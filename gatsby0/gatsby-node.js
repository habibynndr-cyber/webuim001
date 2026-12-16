/**
 * Implement Gatsby's Node APIs in this file.
 *
 * See: https://www.gatsbyjs.com/docs/reference/config-files/gatsby-node/
 */

const fs = require(`fs`)
const path = require(`path`)
const { createFilePath, createRemoteFileNode } = require(`gatsby-source-filesystem`)

// Load environment variables (.env.development / .env.production / .env)
try {
  const dotenv = require(`dotenv`)
  const envName = process.env.NODE_ENV || `development`
  const envCandidates = [
    path.resolve(__dirname, `.env.${envName}`),
    path.resolve(__dirname, `.env`),
  ]
  for (const envPath of envCandidates) {
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath, quiet: true })
    }
  }
} catch {
  // dotenv optional if environment variables are injected directly
}

// Templates
const blogPost = path.resolve(`./src/templates/blog-post.js`)
const cmsPostTemplate = path.resolve(`./src/templates/cms-post.js`)
const cmsPageTemplate = path.resolve(`./src/templates/cms-page.js`)
const cmsTaxonomyTemplate = path.resolve(`./src/templates/cms-taxonomy.js`)

const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|avif|bmp|tiff?)(\?.*)?$/i

function isLikelyImageUrl(url) {
  if (!url || typeof url !== `string`) return false
  return /^https?:\/\//i.test(url) && IMAGE_EXT_REGEX.test(url)
}

async function fetchCmsJson(baseUrl, endpoint, { apiKey, locale }) {
  const cleanBase = baseUrl.replace(/\/+$/, ``)
  const separator = endpoint.includes(`?`) ? `&` : `?`
  const url = `${cleanBase}${endpoint}${separator}locale=${encodeURIComponent(locale)}`

  const headers = {
    Accept: `application/json`,
  }
  if (apiKey) {
    headers[`X-API-Key`] = apiKey
  }

  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(30000),
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText} for ${url}`)
  }

  return response.json()
}

async function tryCreateRemoteImage({
  url,
  parentNodeId,
  createNode,
  createNodeId,
  getCache,
  reporter,
  forceAttempt = false,
}) {
  if (!url || typeof url !== `string` || !/^https?:\/\//i.test(url)) {
    return null
  }
  if (!forceAttempt && !isLikelyImageUrl(url)) {
    return null
  }

  try {
    const fileNode = await createRemoteFileNode({
      url,
      parentNodeId,
      createNode,
      createNodeId,
      getCache,
    })
    return fileNode ? fileNode.id : null
  } catch (err) {
    reporter.warn(
      `[CMS Media] Gagal mengunduh gambar (${url}), fallback ke URL asli: ${err.message}`
    )
    return null
  }
}

/**
 * @type {import('gatsby').GatsbyNode['sourceNodes']}
 */
exports.sourceNodes = async ({
  actions,
  createNodeId,
  createContentDigest,
  getCache,
  reporter,
}) => {
  const { createNode } = actions

  const apiUrl = (process.env.CMS_API_URL || `http://127.0.0.1:8000/api/v1`).trim()
  const apiKey = (process.env.CMS_API_KEY || ``).trim()
  const locale = (process.env.CMS_LOCALE || `id`).trim()
  const strictMode = String(process.env.CMS_STRICT || `false`).toLowerCase() === `true`

  const createSyncStatusNode = ({ connected, errorMessage = null }) => {
    const payload = {
      connected,
      apiUrl,
      locale,
      errorMessage,
      syncedAt: new Date().toISOString(),
    }
    createNode({
      ...payload,
      id: createNodeId(`cms-sync-status`),
      internal: {
        type: `CmsSyncStatus`,
        contentDigest: createContentDigest(payload),
      },
    })
  }

  let posts = []
  let pages = []
  let tags = []
  let faqs = []
  let libraries = []
  let navigations = []

  try {
    const syncResponse = await fetchCmsJson(apiUrl, `/sync`, { apiKey, locale })
    const payload = syncResponse?.data || {}

    posts = Array.isArray(payload.posts) ? payload.posts : []
    pages = Array.isArray(payload.pages) ? payload.pages : []
    tags = Array.isArray(payload.tags) ? payload.tags : []
    faqs = Array.isArray(payload.faqs) ? payload.faqs : []
    libraries = Array.isArray(payload.libraries) ? payload.libraries : []
    navigations = Array.isArray(payload.navigations) ? payload.navigations : []

    reporter.info(
      `[CMS] Sinkronisasi berhasil dari ${apiUrl}: ${posts.length} posts, ${pages.length} pages, ${tags.length} tags, ${faqs.length} faqs, ${libraries.length} libraries, ${navigations.length} navigations.`
    )
    createSyncStatusNode({ connected: true })
  } catch (err) {
    const msg = `Tidak dapat mengambil data dari CMS API (${apiUrl}): ${err.message}`
    if (strictMode) {
      reporter.panicOnBuild(`[CMS_STRICT=true] ${msg}`)
      return
    }
    reporter.warn(
      `[CMS] ${msg}. Melanjutkan build dengan fallback kosong (atur CMS_STRICT=true untuk mode fail-fast).`
    )
    createSyncStatusNode({ connected: false, errorMessage: err.message })
    return
  }

  // Create CmsPost nodes + remote featured images
  for (const post of posts) {
    const nodeId = createNodeId(`cms-post-${post.id}`)
    const featuredImageFile = await tryCreateRemoteImage({
      url: post.featured_image,
      parentNodeId: nodeId,
      createNode,
      createNodeId,
      getCache,
      reporter,
      forceAttempt: true,
    })

    const nodeData = {
      cmsId: post.id,
      slug: post.slug,
      title: post.title || post.slug,
      description: post.description || ``,
      excerpt: post.excerpt || ``,
      contentHtml: post.content_html || ``,
      featuredImageUrl: post.featured_image || null,
      featuredImageFile,
      postType: post.post_type || `post`,
      status: post.status || `publish`,
      isSticky: Boolean(post.is_sticky),
      ordering: Number(post.ordering || 0),
      publishedAt: post.published_at || null,
      updatedAt: post.updated_at || null,
      author: post.author || null,
      categories: Array.isArray(post.categories) ? post.categories : [],
      tags: Array.isArray(post.tags) ? post.tags : [],
    }

    createNode({
      ...nodeData,
      id: nodeId,
      internal: {
        type: `CmsPost`,
        contentDigest: createContentDigest(nodeData),
      },
    })
  }

  // Create CmsPage nodes + remote featured images
  for (const page of pages) {
    const nodeId = createNodeId(`cms-page-${page.id}`)
    const featuredImageFile = await tryCreateRemoteImage({
      url: page.featured_image,
      parentNodeId: nodeId,
      createNode,
      createNodeId,
      getCache,
      reporter,
      forceAttempt: true,
    })

    const nodeData = {
      cmsId: page.id,
      slug: page.slug,
      title: page.title || page.slug,
      description: page.description || ``,
      excerpt: page.excerpt || ``,
      contentHtml: page.content_html || ``,
      featuredImageUrl: page.featured_image || null,
      featuredImageFile,
      ordering: Number(page.ordering || 0),
      parentId: page.parent_id || null,
      parentSlug: page.parent_slug || null,
      publishedAt: page.published_at || null,
      updatedAt: page.updated_at || null,
      author: page.author || null,
    }

    createNode({
      ...nodeData,
      id: nodeId,
      internal: {
        type: `CmsPage`,
        contentDigest: createContentDigest(nodeData),
      },
    })
  }

  // Create CmsTag nodes
  for (const tag of tags) {
    const nodeData = {
      cmsId: tag.id,
      name: tag.name || tag.slug,
      slug: tag.slug,
      type: tag.type || `tag`,
      description: tag.description || ``,
      postsCount: Number(tag.posts_count || 0),
    }

    createNode({
      ...nodeData,
      id: createNodeId(`cms-tag-${tag.id}`),
      internal: {
        type: `CmsTag`,
        contentDigest: createContentDigest(nodeData),
      },
    })
  }

  // Create CmsFaq nodes
  for (const faq of faqs) {
    const nodeData = {
      cmsId: faq.id,
      question: faq.question || ``,
      answer: faq.answer || ``,
      tags: Array.isArray(faq.tags) ? faq.tags : [],
      updatedAt: faq.updated_at || null,
    }

    createNode({
      ...nodeData,
      id: createNodeId(`cms-faq-${faq.id}`),
      internal: {
        type: `CmsFaq`,
        contentDigest: createContentDigest(nodeData),
      },
    })
  }

  // Create CmsLibrary nodes + optimize image files if applicable
  for (const lib of libraries) {
    const nodeId = createNodeId(`cms-library-${lib.id}`)
    const shouldAttemptImage =
      lib.type === `IMAGE` || isLikelyImageUrl(lib.file_url)
    const mediaFile = shouldAttemptImage
      ? await tryCreateRemoteImage({
          url: lib.file_url,
          parentNodeId: nodeId,
          createNode,
          createNodeId,
          getCache,
          reporter,
          forceAttempt: lib.type === `IMAGE`,
        })
      : null

    const files = Array.isArray(lib.files)
      ? lib.files.map(f => ({
          id: f.id || null,
          name: f.name || ``,
          mimeType: f.mime_type || ``,
          size: Number(f.size || 0),
          url: f.url || ``,
        }))
      : []

    const nodeData = {
      cmsId: lib.id,
      slug: lib.slug,
      title: lib.title || lib.slug,
      description: lib.description || ``,
      type: lib.type || `FILE`,
      fileUrl: lib.file_url || null,
      mediaFile,
      files,
      tags: Array.isArray(lib.tags) ? lib.tags : [],
      updatedAt: lib.updated_at || null,
    }

    createNode({
      ...nodeData,
      id: nodeId,
      internal: {
        type: `CmsLibrary`,
        contentDigest: createContentDigest(nodeData),
      },
    })
  }

  // Create CmsNavigation nodes
  for (const nav of navigations) {
    const items = Array.isArray(nav.items)
      ? nav.items.map(item => ({
          label: item.label || ``,
          type: item.type || `external-link`,
          url: item.url || `/`,
          target: item.target || `_self`,
          children: Array.isArray(item.children)
            ? item.children.map(child => ({
                label: child.label || ``,
                type: child.type || `external-link`,
                url: child.url || `/`,
                target: child.target || `_self`,
              }))
            : [],
        }))
      : []

    const nodeData = {
      cmsId: nav.id,
      name: nav.name || nav.handle,
      handle: nav.handle,
      items,
      updatedAt: nav.updated_at || null,
    }

    createNode({
      ...nodeData,
      id: createNodeId(`cms-navigation-${nav.id}`),
      internal: {
        type: `CmsNavigation`,
        contentDigest: createContentDigest(nodeData),
      },
    })
  }
}

/**
 * @type {import('gatsby').GatsbyNode['createPages']}
 */
exports.createPages = async ({ graphql, actions, reporter }) => {
  const { createPage } = actions

  const result = await graphql(`
    {
      allMarkdownRemark(sort: { frontmatter: { date: ASC } }, limit: 1000) {
        nodes {
          id
          fields {
            slug
          }
        }
      }
      allCmsPost(sort: { publishedAt: ASC }, limit: 1000) {
        nodes {
          id
          slug
        }
      }
      allCmsPage(limit: 1000) {
        nodes {
          id
          slug
        }
      }
      allCmsTag(limit: 1000) {
        nodes {
          id
          slug
          type
          name
        }
      }
    }
  `)

  if (result.errors) {
    reporter.panicOnBuild(
      `There was an error loading pages for build`,
      result.errors
    )
    return
  }

  // 1. Starter Markdown blog posts (dipertahankan sementara)
  const markdownPosts = result.data.allMarkdownRemark.nodes
  if (markdownPosts.length > 0) {
    markdownPosts.forEach((post, index) => {
      const previousPostId = index === 0 ? null : markdownPosts[index - 1].id
      const nextPostId =
        index === markdownPosts.length - 1 ? null : markdownPosts[index + 1].id

      createPage({
        path: post.fields.slug,
        component: blogPost,
        context: {
          id: post.id,
          previousPostId,
          nextPostId,
        },
      })
    })
  }

  // 2. CMS Posts -> /artikel/:slug
  const cmsPosts = result.data.allCmsPost.nodes
  cmsPosts.forEach((post, index) => {
    const previousPostId = index === 0 ? null : cmsPosts[index - 1].id
    const nextPostId =
      index === cmsPosts.length - 1 ? null : cmsPosts[index + 1].id

    createPage({
      path: `/artikel/${post.slug}`,
      component: cmsPostTemplate,
      context: {
        id: post.id,
        previousPostId,
        nextPostId,
      },
    })
  })

  // 3. CMS Pages -> /halaman/:slug
  const cmsPages = result.data.allCmsPage.nodes
  cmsPages.forEach(page => {
    createPage({
      path: `/halaman/${page.slug}`,
      component: cmsPageTemplate,
      context: {
        id: page.id,
      },
    })
  })

  // 4. CMS Categories & Tags -> /kategori/:slug & /tag/:slug
  const cmsTags = result.data.allCmsTag.nodes
  const seenPaths = new Set()
  cmsTags.forEach(tag => {
    if (!tag.slug) return
    if (tag.type === `category`) {
      const pagePath = `/kategori/${tag.slug}`
      if (!seenPaths.has(pagePath)) {
        seenPaths.add(pagePath)
        createPage({
          path: pagePath,
          component: cmsTaxonomyTemplate,
          context: {
            slug: tag.slug,
            tagType: `category`,
            name: tag.name,
          },
        })
      }
    } else if (tag.type === `tag`) {
      const pagePath = `/tag/${tag.slug}`
      if (!seenPaths.has(pagePath)) {
        seenPaths.add(pagePath)
        createPage({
          path: pagePath,
          component: cmsTaxonomyTemplate,
          context: {
            slug: tag.slug,
            tagType: `tag`,
            name: tag.name,
          },
        })
      }
    }
  })
}

/**
 * @type {import('gatsby').GatsbyNode['onCreateNode']}
 */
exports.onCreateNode = ({ node, actions, getNode }) => {
  const { createNodeField } = actions

  if (node.internal.type === `MarkdownRemark`) {
    const value = createFilePath({ node, getNode })

    createNodeField({
      name: `slug`,
      node,
      value,
    })
  }
}

/**
 * @type {import('gatsby').GatsbyNode['createSchemaCustomization']}
 */
exports.createSchemaCustomization = ({ actions }) => {
  const { createTypes } = actions

  createTypes(`
    type SiteSiteMetadata {
      author: Author
      siteUrl: String
      social: Social
    }

    type Author {
      name: String
      summary: String
    }

    type Social {
      twitter: String
    }

    type MarkdownRemark implements Node {
      frontmatter: Frontmatter
      fields: Fields
    }

    type Frontmatter {
      title: String
      description: String
      date: Date @dateformat
    }

    type Fields {
      slug: String
    }

    type CmsAuthor {
      id: Int
      name: String
    }

    type CmsTagRef {
      id: Int
      name: String
      slug: String
      type: String
    }

    type CmsPost implements Node {
      cmsId: Int!
      slug: String!
      title: String!
      description: String
      excerpt: String
      contentHtml: String
      featuredImageUrl: String
      featuredImageFile: File @link
      postType: String
      status: String
      isSticky: Boolean
      ordering: Int
      publishedAt: Date @dateformat
      updatedAt: Date @dateformat
      author: CmsAuthor
      categories: [CmsTagRef!]!
      tags: [CmsTagRef!]!
    }

    type CmsPage implements Node {
      cmsId: Int!
      slug: String!
      title: String!
      description: String
      excerpt: String
      contentHtml: String
      featuredImageUrl: String
      featuredImageFile: File @link
      ordering: Int
      parentId: Int
      parentSlug: String
      publishedAt: Date @dateformat
      updatedAt: Date @dateformat
      author: CmsAuthor
    }

    type CmsTag implements Node {
      cmsId: Int!
      name: String!
      slug: String!
      type: String!
      description: String
      postsCount: Int!
    }

    type CmsFaq implements Node {
      cmsId: Int!
      question: String!
      answer: String!
      tags: [CmsTagRef!]!
      updatedAt: Date @dateformat
    }

    type CmsLibraryFile {
      id: Int
      name: String
      mimeType: String
      size: Int
      url: String
    }

    type CmsLibrary implements Node {
      cmsId: Int!
      slug: String!
      title: String!
      description: String
      type: String
      fileUrl: String
      mediaFile: File @link
      files: [CmsLibraryFile!]!
      tags: [CmsTagRef!]!
      updatedAt: Date @dateformat
    }

    type CmsNavigationChild {
      label: String!
      type: String
      url: String!
      target: String
    }

    type CmsNavigationItem {
      label: String!
      type: String
      url: String!
      target: String
      children: [CmsNavigationChild!]!
    }

    type CmsNavigation implements Node {
      cmsId: Int!
      name: String!
      handle: String!
      items: [CmsNavigationItem!]!
      updatedAt: Date @dateformat
    }

    type CmsSyncStatus implements Node {
      connected: Boolean!
      apiUrl: String!
      locale: String!
      errorMessage: String
      syncedAt: String
    }
  `)
}
