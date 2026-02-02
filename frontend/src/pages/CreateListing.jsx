import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const CreateListing = () => {
  const navigate = useNavigate();

  const [listing, setListing] = useState({
    title: "",
    description: "",
    price: "",
    country: "",
    location: "",
  });

  const [image, setImage] = useState(null);
  const [error, setError] = useState("");

  // handle input change
  const handleChange = (e) => {
    setListing({ ...listing, [e.target.name]: e.target.value });
  };

  // handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const formData = new FormData();

      // listing fields
      Object.keys(listing).forEach((key) => {
        formData.append(`listing[${key}]`, listing[key]);
      });

      // ✅ correct multer field name
      if (image) {
        formData.append("image", image);
      }

      await api.post("/listings", formData);

      navigate("/listings");
    } catch (err) {
      console.error(err);
      setError("Failed to create listing");
    }
  };

  return (
    <div className="row">
      <div className="col-8 offset-2">
        <h2>Create New Listing</h2>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit} className="needs-validation" noValidate>
          {/* TITLE */}
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              type="text"
              name="title"
              className="form-control"
              value={listing.title}
              onChange={handleChange}
              required
            />
          </div>

          {/* DESCRIPTION */}
          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-control"
              value={listing.description}
              onChange={handleChange}
              required
            />
          </div>

          {/* IMAGE */}
          <div className="mb-3">
            <label className="form-label">Image</label>
            <input
              type="file"
              className="form-control"
              onChange={(e) => setImage(e.target.files[0])}
            />
          </div>

          {/* PRICE + COUNTRY */}
          <div className="row">
            <div className="mb-3 col-md-4">
              <label className="form-label">Price per day</label>
              <input
                type="number"
                name="price"
                className="form-control"
                value={listing.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3 col-md-8">
              <label className="form-label">Country</label>
              <input
                type="text"
                name="country"
                className="form-control"
                value={listing.country}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* LOCATION */}
          <div className="mb-3">
            <label className="form-label">Location</label>
            <input
              type="text"
              name="location"
              className="form-control"
              value={listing.location}
              onChange={handleChange}
              required
            />
          </div>

          <button className="btn add-btn mt-3">Add</button>
        </form>
      </div>
    </div>
  );
};

export default CreateListing;
