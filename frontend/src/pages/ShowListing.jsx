import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";

const ShowListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [listing, setListing] = useState(null);
  const [review, setReview] = useState({ rating: 5, comment: "" });

  // 🔹 fetch listing
  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await api.get(`/listings/${id}`);
        setListing(res.data);
      } catch {
        navigate("/listings", {
          replace: true,
          state: { message: "Unable to load that listing right now." },
        });
      }
    };
    fetchListing();
  }, [id, navigate]);

  // 🔹 submit review
  const submitReview = async (e) => {
  e.preventDefault();

  await api.post(`/listings/${id}/reviews`, {
    review: {
      rating: Number(review.rating),
      comment: review.comment,
    },
  });

  const res = await api.get(`/listings/${id}`);
  setListing(res.data);

  setReview({ rating: 5, comment: "" });
};

  // 🔹 delete listing
  const deleteListing = async () => {
    await api.delete(`/listings/${id}`);
    navigate("/listings");
  };

  if (!listing) return <h3>Loading...</h3>;

  const isOwner = user && listing.owner._id === user.id;

  return (
    <>
      {/* TITLE */}
      <div className="row mt-3">
        <div className="col-8 offset-2">
          <h3>{listing.title}:</h3>
        </div>
      </div>

      {/* CARD */}
      <div className="card col-8 offset-2 show-card">
        <img
          src={listing.image?.url}
          className="card-img-top show-img"
          alt="listing"
        />

        <div className="card-body">
          <p className="card-text">
            <i>Owned by: {listing.owner.username}</i>
          </p>
          <p>Desciption :{listing.description}</p>
          <p>Price : ₹ {listing.price.toLocaleString("en-IN")}</p>
          <p>Location : {listing.location}</p>
          <p>Country : {listing.country}</p>
        </div>
      </div>

      {/* OWNER BUTTONS */}
      {isOwner && (
        <div className="btns mt-3">
          <Link
            to={`/listings/${id}/edit`}
            className="btn btn-dark col-1 offset-3 edit-btn"
          >
            Edit
          </Link>
          <button
            onClick={deleteListing}
            className="btn btn-dark ms-3"
          >
            Delete
          </button>
        </div>
      )}

      <hr />

      {/* ADD REVIEW */}
      {isAuthenticated && (
        <div className="col-8 offset-2">
          <h4>Leave a review</h4>

          <form onSubmit={submitReview}>
            <div className="mb-3">
              <label>Rating</label>
              <select
                className="form-control"
                value={review.rating}
                onChange={(e) =>
                  setReview({ ...review, rating: e.target.value })
                }
              >
                {[1, 2, 3, 4, 5].map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label>Comment</label>
              <textarea
                className="form-control"
                required
                value={review.comment}
                onChange={(e) =>
                  setReview({ ...review, comment: e.target.value })
                }
              />
            </div>

            <button className="btn btn-outline-dark">
              Submit
            </button>
          </form>
        </div>
      )}

      <hr />

      {/* REVIEWS */}
      <div className="col-8 offset-2">
        <h4>All Reviews</h4>

        <div className="row">
          {listing.reviews.map((r) => (
            <div className="card col-5 ms-3 mb-3" key={r._id}>
              <div className="card-body">
                <h5>{r.author.username}</h5>
                <p>⭐ {r.rating}</p>
                <p>{r.comment}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default ShowListing;
