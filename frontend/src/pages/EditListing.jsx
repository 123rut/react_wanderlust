import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

const EditListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listing, setListing] = useState({
    title: "",
    description: "",
    price: 0,
    country: "",
    location: "",
    category:"",
  });

  const [image, setImage] = useState(null);
  const [originalImage, setOriginalImage] = useState("");
  const [error, setError] = useState("");

  // 🔹 fetch existing listing
  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await api.get(`/listings/${id}`);

        setListing({
          title: res.data.title,
          description: res.data.description,
          price: res.data.price,
          country: res.data.country,
          location: res.data.location,
          category:res.data.category||"",
        });

        setOriginalImage(res.data.image?.url || "");
      } catch (err) {
        console.error(err);
        setError("Failed to load listing");
      }
    };

    fetchListing();
  }, [id]);

  // 🔹 handle input change
  const handleChange = (e) => {
    setListing({ ...listing, [e.target.name]: e.target.value });
  };

  // 🔹 handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const formData = new FormData();
console.log("🔥 CATEGORY VALUE:", listing.category);
console.log("🔥 FULL DATA:", listing);

    Object.keys(listing).forEach((key) => {
      formData.append(`listing[${key}]`, listing[key]);
    });

    if (image) {
      // 🔥 must match multer field name
      formData.append("image", image);
    }

    try {
      await api.put(`/listings/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      navigate(`/listings/${id}`);
    } catch (err) {
      console.error(err);

  setError(
    err.response?.data?.message || "Failed to update listing"
  );
    }
  };

  return (
    <>
      <h3>Edit your Listings</h3>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row mt-3">
        <div className="col-8 offset-2">
          <form onSubmit={handleSubmit} noValidate>
            {/* TITLE */}
            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                type="text"
                name="title"
                value={listing.title}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            {/* DESCRIPTION */}
            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                value={listing.description}
                onChange={handleChange}
                className="form-control"
                rows="4"
                required
              />
            </div>

            {/* ORIGINAL IMAGE */}
            {originalImage && (
              <div className="mb-3">
                <p>Original listing image</p>
                <img
                  src={originalImage}
                  alt="original"
                  className="img-fluid mt-2"
                />
              </div>
            )}

            {/* NEW IMAGE */}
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
                <label className="form-label">Price</label>
                <input
                  type="number"
                  name="price"
                  value={listing.price}
                  onChange={handleChange}
                  className="form-control"
                  required
                />
              </div>

              <div className="mb-3 col-md-8">
                <label className="form-label">Country</label>
                <input
                  type="text"
                  name="country"
                  value={listing.country}
                  onChange={handleChange}
                  className="form-control"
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
                value={listing.location}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <button className="btn edit-btn mt-3 mb-3">Edit</button>
          </form>
        </div>
      </div>
    </>
  );
};

export default EditListing;
