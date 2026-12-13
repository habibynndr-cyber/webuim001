
import React from "react";

const Progress0 = () => {
  return (
    <div className="container mt-5">
      <h3 className="mb-4">Progress Bar Bootstrap</h3>

      {/* Basic Progress */}
      <p>Basic Progress</p>
      <div className="progress mb-3">
        <div className="progress-bar" style={{ width: "25%" }}>
          25%
        </div>
      </div>

      {/* Different Colors */}
      <p>Success</p>
      <div className="progress mb-3">
        <div className="progress-bar bg-success" style={{ width: "40%" }}>
          40%
        </div>
      </div>

      <p>Info</p>
      <div className="progress mb-3">
        <div className="progress-bar bg-info" style={{ width: "60%" }}>
          60%
        </div>
      </div>

      <p>Warning</p>
      <div className="progress mb-3">
        <div className="progress-bar bg-warning" style={{ width: "75%" }}>
          75%
        </div>
      </div>

      <p>Danger</p>
      <div className="progress mb-3">
        <div className="progress-bar bg-danger" style={{ width: "90%" }}>
          90%
        </div>
      </div>

      {/* Striped */}
      <p>Striped Progress</p>
      <div className="progress mb-3">
        <div className="progress-bar progress-bar-striped bg-success"
          style={{ width: "50%" }}>
          50%
        </div>
      </div>

      {/* Animated */}
      <p>Animated Progress</p>
      <div className="progress mb-3">
        <div className="progress-bar progress-bar-striped progress-bar-animated"
          style={{ width: "70%" }}>
          70%
        </div>
      </div>

      {/* Multiple Bars */}
      <p>Multiple Progress Bars</p>
      <div className="progress mb-3">
        <div className="progress-bar" style={{ width: "30%" }}>30%</div>
        <div className="progress-bar bg-success" style={{ width: "20%" }}>20%</div>
        <div className="progress-bar bg-warning" style={{ width: "25%" }}>25%</div>
      </div>
    </div>
  );
};

export default Progress0;
