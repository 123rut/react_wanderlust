import { useLocation } from "react-router-dom";

const Error = ({ message }) => {
  const location = useLocation();

  // fallback message if none is passed
  const errorMessage =
    message || location.state?.message || "Something went wrong";

  return (
    <div className="row">
      <div
        className="alert alert-danger col-6 offset-3 mt-4"
        role="alert"
      >
        <p className="alert-heading">{errorMessage}</p>
      </div>
    </div>
  );
};

export default Error;
