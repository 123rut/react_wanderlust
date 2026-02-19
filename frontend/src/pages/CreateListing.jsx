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
    category: "",
  });

  const [image, setImage] = useState(null);
  const [error, setError] = useState("");

  // handle input change
  const handleChange = (e) => {
    setListing({ ...listing, [e.target.name]: e.target.value });
  };

  // handle submit
  // handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("1. Submit clicked"); // Checkpoint 1
    setError("");

    try {
      const formData = new FormData();

      // 🔴 OLD (Causes 400 Error):
      // formData.append("title", listing.title);

      // ✅ NEW (Passes Validation):
      // We wrap the keys in "listing[key]" so the backend receives { listing: { title: "..." } }
      formData.append("listing[title]", listing.title);
      formData.append("listing[description]", listing.description);
      formData.append("listing[location]", listing.location);
      formData.append("listing[country]", listing.country);
      formData.append("listing[price]", listing.price);
      formData.append("listing[category]", listing.category);

      // Image handling is correct, keep this as is
      if (image) {
        formData.append("image", image);
      }
      console.log("2. Sending request..."); // Checkpoint 2
      // Send the request
      await api.post("/listings", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      console.log("3. Request Success! Attempting to navigate..."); // Checkpoint 3

      navigate("/listings");
      console.log("4. Navigate called"); // Checkpoint 4
    } catch (err) {
      console.error(
        "Error creating listing:",
        err.response?.data || err.message,
      );
      // Show the actual error message from the backend if available
      setError(err.response?.data?.error || "Failed to create listing");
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
              encype="multipart/form-data"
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

          {/*category */}
          <div className="mb-3">
            <label className="form-label">Category</label>
            <select
              name="category"
              className="form-control"
              value={listing.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
         
              <option value="Rooms">Rooms</option>
              <option value="Iconic Cities">Iconic Cities</option>
              <option value="Mountains">Mountains</option>
              <option value="Castles">Castles</option>
              <option value="Amazing Pools">Amazing Pools</option>
              <option value="Camping">Camping</option>
              <option value="Farms">Farms</option>
              <option value="Arctic Pools">Arctic Pools</option>
              <option value="Dome">Dome</option>
              <option value="Boat House">Boat House</option>
            </select>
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
