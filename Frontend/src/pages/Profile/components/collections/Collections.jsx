import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../../context/AuthContext";
import "./Collections.css";

// Same limits as Backend/models/Collection.js
const NAME_MAX_LENGTH = 50;
const DESCRIPTION_MAX_LENGTH = 200;

function Collections({ onBack }) {
  const { token } = useAuth();

  const [collections, setCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState(null);

  const [loading, setLoading] = useState(true);
  const [collectionLoading, setCollectionLoading] = useState(false);

  const [error, setError] = useState("");

  // Create / rename form: null (closed) | "create" | { collection } (editing)
  const [formMode, setFormMode] = useState(null);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [formSaving, setFormSaving] = useState(false);

  // "•••" menu and delete state
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Remove-movie state (inside a collection)
  const [removingMovieId, setRemovingMovieId] = useState(null);

  // Small helper for requests that change data
  const apiRequest = async (path, options = {}) => {
    const response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

    let data = null;

    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      throw new Error(data?.message || "Request failed");
    }

    return data;
  };

  // FETCH ALL COLLECTIONS
  const fetchCollections = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      setError("");

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/collections`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch collections");
      }

      const data = await response.json();

      setCollections(data.collections || []);
    } catch (error) {
      console.error("Error loading collections:", error);

      setError("Unable to load your collections.");
      setCollections([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Not signed in: nothing to load, so stop the loading state
    if (!token) {
      setLoading(false);
      return;
    }

    fetchCollections();
  }, [token]);

  // Close the "•••" menu on an outside click/tap or Escape
  useEffect(() => {
    if (!menuOpenId) return;

    const handlePointerDown = (event) => {
      if (!event.target.closest?.(".collection-menu-wrapper")) {
        setMenuOpenId(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpenId(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpenId]);

  // OPEN COLLECTION
  const openCollection = async (collectionId) => {
    try {
      setCollectionLoading(true);
      setError("");
      setMenuOpenId(null);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/collections/${collectionId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch collection");
      }

      const data = await response.json();

      setSelectedCollection(data);
    } catch (error) {
      console.error("Error loading collection:", error);

      setError("Unable to open this collection.");
    } finally {
      setCollectionLoading(false);
    }
  };

  // BACK TO COLLECTION LIST (also refreshes the movie counts)
  const closeCollection = () => {
    setSelectedCollection(null);
    setError("");

    fetchCollections(true);
  };

  // =========================
  // CREATE / RENAME FORM
  // =========================

  const openCreateForm = () => {
    setMenuOpenId(null);
    setFormMode("create");
    setFormName("");
    setFormDescription("");
    setFormError("");
  };

  const openEditForm = (collection) => {
    setMenuOpenId(null);
    setFormMode({ collection });
    setFormName(collection.name || "");
    setFormDescription(collection.description || "");
    setFormError("");
  };

  const closeForm = () => {
    if (formSaving) return;

    setFormMode(null);
    setFormName("");
    setFormDescription("");
    setFormError("");
  };

  const submitForm = async (event) => {
    event.preventDefault();

    const name = formName.trim();

    if (!name) {
      setFormError("Collection name is required.");
      return;
    }

    const body = JSON.stringify({
      name,
      description: formDescription.trim(),
    });

    try {
      setFormSaving(true);
      setFormError("");

      if (formMode === "create") {
        const data = await apiRequest("/collections", {
          method: "POST",
          body,
        });

        setCollections((current) => [
          { ...data.collection, movieCount: 0 },
          ...current,
        ]);
      } else {
        const collectionId = formMode.collection._id;

        const data = await apiRequest(`/collections/${collectionId}`, {
          method: "PUT",
          body,
        });

        setCollections((current) =>
          current.map((item) =>
            item._id === collectionId
              ? {
                  ...item,
                  name: data.collection.name,
                  description: data.collection.description,
                }
              : item,
          ),
        );
      }

      setFormMode(null);
      setFormName("");
      setFormDescription("");
    } catch (error) {
      console.error("Error saving collection:", error);

      setFormError(error.message || "Couldn't save the collection.");
    } finally {
      setFormSaving(false);
    }
  };

  // =========================
  // DELETE COLLECTION
  // =========================

  const handleDeleteCollection = async (collection) => {
    setMenuOpenId(null);

    const confirmed = window.confirm(
      `Delete the collection "${collection.name}"?\n\nThe movies themselves are not deleted, only this collection.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(collection._id);
      setError("");

      await apiRequest(`/collections/${collection._id}`, {
        method: "DELETE",
      });

      setCollections((current) =>
        current.filter((item) => item._id !== collection._id),
      );
    } catch (error) {
      console.error("Error deleting collection:", error);

      setError(error.message || "Couldn't delete the collection.");
    } finally {
      setDeletingId(null);
    }
  };

  // =========================
  // REMOVE A MOVIE FROM THE OPEN COLLECTION
  // =========================

  const handleRemoveMovie = async (movieId) => {
    if (!selectedCollection) return;

    const collectionId = selectedCollection.collection._id;

    try {
      setRemovingMovieId(movieId);
      setError("");

      await apiRequest(`/collections/${collectionId}/movies/${movieId}`, {
        method: "DELETE",
      });

      setSelectedCollection((current) =>
        current
          ? {
              ...current,
              movies: current.movies.filter((movie) => movie._id !== movieId),
            }
          : current,
      );
    } catch (error) {
      console.error("Error removing movie:", error);

      setError(error.message || "Couldn't remove the movie.");
    } finally {
      setRemovingMovieId(null);
    }
  };

  // COLLECTION DETAIL VIEW
  if (selectedCollection) {
    const { collection, movies } = selectedCollection;

    return (
      <section className="collections">
        <button
          type="button"
          className="collections-back-btn"
          onClick={closeCollection}
        >
          <span>←</span>
          Back to Collections
        </button>

        <div className="collection-detail-header">
          <div>
            <span className="collection-detail-label">YOUR COLLECTION</span>

            <h2>{collection.name}</h2>

            <p>
              {collection.description || "Movies saved in this collection."}
            </p>
          </div>

          <div className="collection-detail-count">
            <strong>{movies.length}</strong>

            <span>{movies.length === 1 ? "movie" : "movies"}</span>
          </div>
        </div>

        {error && <div className="collections-error">{error}</div>}

        {movies.length === 0 ? (
          <div className="collection-detail-empty">
            <div className="collections-empty-icon">▱</div>

            <h3>This collection is empty</h3>

            <p>Add movies to this collection and they will appear here.</p>
          </div>
        ) : (
          <div className="collection-movies-grid">
            {movies.map((movie) => (
              <div className="collection-movie-item" key={movie._id}>
                <Link
                  to={`/movie/${movie._id}`}
                  className="collection-movie-link"
                >
                  <article className="collection-movie-card">
                    <div className="collection-movie-poster">
                      {movie.poster ? (
                        <img src={movie.poster} alt={movie.title} />
                      ) : (
                        <div className="collection-movie-no-poster">
                          No Poster
                        </div>
                      )}
                    </div>

                    <div className="collection-movie-info">
                      <h3>{movie.title}</h3>

                      {movie.released && (
                        <span>{new Date(movie.released).getFullYear()}</span>
                      )}
                    </div>
                  </article>
                </Link>

                <button
                  type="button"
                  className="collection-movie-remove"
                  onClick={() => handleRemoveMovie(movie._id)}
                  disabled={removingMovieId === movie._id}
                  aria-label={`Remove ${movie.title} from this collection`}
                >
                  {removingMovieId === movie._id ? "Removing..." : "Remove"}
                </button>
              </div>
            ))}
          </div>
        )}

        {collectionLoading && (
          <div className="collections-loading-overlay">Loading...</div>
        )}
      </section>
    );
  }

  const isEditing = formMode && formMode !== "create";

  // COLLECTION LIST VIEW
  return (
    <section className="collections">
      <button type="button" className="collections-back-btn" onClick={onBack}>
        <span>←</span>
        Back to Overview
      </button>

      <div className="collections-header">
        <div className="collections-heading">
          <span>YOUR LIBRARY</span>

          <div className="collections-title-row">
            <h2>Collections</h2>

            {!loading && (
              <span className="collections-count">{collections.length}</span>
            )}
          </div>

          <p>
            Create your own spaces for the movies you want to keep together.
          </p>
        </div>

        <button
          type="button"
          className="collections-primary-btn"
          onClick={openCreateForm}
        >
          <span>+</span>
          New Collection
        </button>
      </div>

      {error && <div className="collections-error">{error}</div>}

      {/* CREATE / RENAME FORM */}
      {formMode && (
        <form className="collection-form" onSubmit={submitForm}>
          <h3>{isEditing ? "Rename collection" : "New collection"}</h3>

          <label className="collection-form-field">
            <span>Name</span>

            <input
              type="text"
              value={formName}
              onChange={(event) => {
                setFormName(event.target.value);
                setFormError("");
              }}
              maxLength={NAME_MAX_LENGTH}
              placeholder="e.g. Weekend watchlist"
              disabled={formSaving}
              autoFocus
            />
          </label>

          <label className="collection-form-field">
            <span>Description (optional)</span>

            <textarea
              rows="2"
              value={formDescription}
              onChange={(event) => {
                setFormDescription(event.target.value);
                setFormError("");
              }}
              maxLength={DESCRIPTION_MAX_LENGTH}
              placeholder="What is this collection for?"
              disabled={formSaving}
            />
          </label>

          {formError && (
            <div className="collection-form-error" role="alert">
              {formError}
            </div>
          )}

          <div className="collection-form-actions">
            <button
              type="button"
              className="collection-form-cancel"
              onClick={closeForm}
              disabled={formSaving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="collection-form-save"
              disabled={formSaving || !formName.trim()}
            >
              {formSaving
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create collection"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="collections-loading">Loading your collections...</div>
      ) : collections.length === 0 ? (
        !formMode && (
          <div className="collections-empty-state">
            <div className="collections-empty-icon">▱</div>

            <h3>Your collections are empty</h3>

            <p>
              Create a collection and start organizing your favorite movies.
            </p>

            <button
              type="button"
              className="collections-empty-btn"
              onClick={openCreateForm}
            >
              + Create your first collection
            </button>
          </div>
        )
      ) : (
        <div className="collections-grid">
          {collections.map((collection) => (
            <article
              className="collection-card"
              key={collection._id}
              onClick={() => openCollection(collection._id)}
            >
              <div className="collection-card-top">
                <div className="collection-icon">▱</div>

                <div className="collection-menu-wrapper">
                  <button
                    type="button"
                    className="collection-menu-btn"
                    aria-label={`Options for ${collection.name}`}
                    aria-haspopup="menu"
                    aria-expanded={menuOpenId === collection._id}
                    onClick={(event) => {
                      event.stopPropagation();

                      setMenuOpenId((current) =>
                        current === collection._id ? null : collection._id,
                      );
                    }}
                  >
                    •••
                  </button>

                  {menuOpenId === collection._id && (
                    <div className="collection-menu" role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={(event) => {
                          event.stopPropagation();
                          openEditForm(collection);
                        }}
                      >
                        Rename
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        className="collection-menu-danger"
                        disabled={deletingId === collection._id}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleDeleteCollection(collection);
                        }}
                      >
                        {deletingId === collection._id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="collection-card-content">
                <h3>{collection.name}</h3>

                <p>
                  {collection.description || "Your personal movie collection"}
                </p>
              </div>

              <div className="collection-card-footer">
                <span>
                  {collection.movieCount}{" "}
                  {collection.movieCount === 1 ? "movie" : "movies"}
                </span>

                <button
                  type="button"
                  className="collection-open"
                  onClick={(event) => {
                    event.stopPropagation();
                    openCollection(collection._id);
                  }}
                >
                  Open →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Collections;
