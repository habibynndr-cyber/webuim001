import * as React from "react"
import Layout from "../layout"

const CmsLayout = ({ location, hero, children }) => (
  <Layout location={location} hero={hero} fullWidth showCmsStatus>
    {children}
  </Layout>
)

export default CmsLayout
