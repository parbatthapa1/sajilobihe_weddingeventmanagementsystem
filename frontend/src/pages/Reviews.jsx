import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import { apiRequest, apiUpload } from "../utils/api";
import { useAuth } from "../context/useAuth";

const GALLERY_SHOWCASE = [
  {
    src: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
    title: "Traditional Vivaha Mandap",
    caption: "Carved wooden mandap and floral stage setup",
  },
  {
    src: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80",
    title: "Open Garden Reception",
    caption: "Outdoor lakeside evening lighting and seating",
  },
  {
    src: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80",
    title: "Crystal Ballroom Feast",
    caption: "Climate-controlled indoor grand reception hall",
  },
];

export default function Reviews() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [venueId, setVenueId] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    try {
      const [revData, venData] = await Promise.all([
        apiRequest("/api/reviews"),
        apiRequest("/api/venues"),
      ]);
      setReviews(revData.reviews || []);
      const vList = venData.venues || [];
      setVenues(vList);
      if (vList.length > 0) {
        setVenueId((prev) => prev || String(vList[0].id));
      }
    } catch (err) {
      setError(err.message || "Could not load reviews");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest("/api/reviews"), apiRequest("/api/venues")])
      .then(([revData, venData]) => {
        if (!active) return;
        setReviews(revData.reviews || []);
        const vList = venData.venues || [];
        setVenues(vList);
        if (vList.length > 0) {
          setVenueId((prev) => prev || String(vList[0].id));
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load reviews");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setRating(5);
    setTitle("");
    setComment("");
    setPhotoFile(null);
  }

  function startEdit(review) {
    setEditingId(review.id);
    setVenueId(String(review.venue_id));
    setRating(review.rating);
    setTitle(review.title);
    setComment(review.comment);
    setPhotoFile(null);
    setError("");
    setSuccess("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      if (!editingId) formData.append("venueId", venueId);
      formData.append("rating", String(rating));
      formData.append("title", title.trim());
      formData.append("comment", comment.trim());
      if (photoFile) {
        formData.append("photo", photoFile);
      }

      if (editingId) {
        await apiUpload(`/api/reviews/${editingId}`, formData, "PUT");
        setSuccess("Review updated successfully.");
      } else {
        await apiUpload("/api/reviews", formData, "POST");
        setSuccess("Review submitted successfully.");
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Could not save review");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(review) {
    if (!window.confirm(`Delete review "${review.title}"?`)) return;
    setError("");
    setSuccess("");
    try {
      await apiRequest(`/api/reviews/${review.id}`, { method: "DELETE" });
      setSuccess("Review deleted.");
      if (editingId === review.id) resetForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Could not delete review");
    }
  }

  return (
    <section className="py-10 sm:py-12">
      <Container>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
            Event Gallery &amp; Feedback
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Venue Gallery &amp; Client Reviews
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
            Explore real wedding venue setups and read or manage feedback posted
            by clients, venue owners, and moderators.
          </p>
        </div>

        {/* Creative Showcase Gallery */}
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {GALLERY_SHOWCASE.map((item) => (
            <Card key={item.title} className="overflow-hidden p-0">
              <img
                src={item.src}
                alt={item.title}
                className="h-44 w-full border-b border-slate-200 object-cover"
              />
              <div className="p-4">
                <h2 className="text-base font-bold text-slate-900">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600">{item.caption}</p>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Create / Edit Review Form */}
          <div className="lg:col-span-4">
            <Card>
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? "Edit Review" : "Write a Venue Review"}
              </h2>
              {!user ? (
                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <p>
                    Sign in as a Client, Venue Owner, or Admin to post or manage
                    reviews with event photos.
                  </p>
                  <Button as={Link} to="/login" className="w-full">
                    Log in to Post Review
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                  {error && <Alert type="error">{error}</Alert>}
                  {success && <Alert type="success">{success}</Alert>}

                  {!editingId && (
                    <div>
                      <label
                        htmlFor="rev-venue"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Venue
                      </label>
                      <select
                        id="rev-venue"
                        value={venueId}
                        onChange={(e) => setVenueId(e.target.value)}
                        className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-600"
                      >
                        {venues.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} ({v.city})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="rev-rating"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Rating (1 to 5)
                    </label>
                    <select
                      id="rev-rating"
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-600"
                    >
                      <option value={5}>5 - Excellent</option>
                      <option value={4}>4 - Very Good</option>
                      <option value={3}>3 - Good</option>
                      <option value={2}>2 - Fair</option>
                      <option value={1}>1 - Needs Improvement</option>
                    </select>
                  </div>

                  <Input
                    id="rev-title"
                    label="Review Title"
                    required
                    placeholder="Memorable reception hall"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />

                  <div>
                    <label
                      htmlFor="rev-comment"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Experience Comment
                    </label>
                    <textarea
                      id="rev-comment"
                      required
                      rows={3}
                      placeholder="Share details about capacity, food, or stage..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm outline-none focus:border-brand-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rev-photo"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Event Photo (Optional)
                    </label>
                    <input
                      id="rev-photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) =>
                        setPhotoFile(e.target.files?.[0] || null)
                      }
                      className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="flex-1"
                    >
                      {submitting
                        ? "Saving..."
                        : editingId
                          ? "Update Review"
                          : "Submit Review"}
                    </Button>
                    {editingId && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={resetForm}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              )}
            </Card>
          </div>

          {/* Reviews List */}
          <div className="space-y-4 lg:col-span-8">
            {loading ? (
              <Card className="py-12 text-center text-sm text-slate-500">
                Loading reviews...
              </Card>
            ) : reviews.length === 0 ? (
              <Card className="py-12 text-center text-sm text-slate-500">
                No reviews published yet.
              </Card>
            ) : (
              reviews.map((r) => {
                const canModify =
                  user && (user.role === "admin" || r.user_id === user.id);
                return (
                  <Card key={r.id}>
                    <div className="flex flex-col gap-4 sm:flex-row">
                      {r.photo_url && (
                        <img
                          src={r.photo_url}
                          alt={r.title}
                          className="h-32 w-full rounded-lg border border-slate-200 object-cover sm:w-44 sm:shrink-0"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <Link
                              to={`/venues/${r.venue_id}`}
                              className="text-xs font-semibold text-brand-600 hover:underline"
                            >
                              {r.venue_name} ({r.venue_city})
                            </Link>
                            <h3 className="mt-0.5 text-base font-bold text-slate-900">
                              {r.title}
                            </h3>
                          </div>
                          <span className="tabular-nums text-xs text-slate-600">
                            Rating: {r.rating} / 5
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-slate-600">
                          {r.comment}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            {r.author_avatar ? (
                              <img
                                src={r.author_avatar}
                                alt={r.author_name}
                                className="h-6 w-6 rounded-full border border-slate-200 object-cover"
                              />
                            ) : (
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-white">
                                {(r.author_name || "U")[0]}
                              </span>
                            )}
                            <span className="font-semibold text-slate-800">
                              {r.author_name}
                            </span>
                            <span className="capitalize text-slate-400">
                              ({r.author_role})
                            </span>
                          </div>

                          {canModify && (
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                className="min-h-8 px-2.5 text-xs"
                                onClick={() => startEdit(r)}
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                className="min-h-8 border-red-200 px-2.5 text-xs text-red-700 hover:bg-red-50"
                                onClick={() => handleDelete(r)}
                              >
                                Delete
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
