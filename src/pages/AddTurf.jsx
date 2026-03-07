import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { turfApi } from "../services/turfApi";
import { canAccessOwnerFeatures } from "../utils/accessControl";

const BACKEND_BASE_URL = "https://turf-python-project.onrender.com";

export default function AddTurf() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const token = localStorage.getItem("access");
  const imageInputRef = useRef(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    location: "",
    open_time: "",
    close_time: "",
    street_address: "",
    city: "",
    district: "",
    state: "",
    pincode: "",
    latitude: "",
    longitude: "",
    region: "",
    image: null,
    image_url: "",
  });
  const [groundCount, setGroundCount] = useState("");
  const [defaultPrice, setDefaultPrice] = useState("");
  const [grounds, setGrounds] = useState([]);
  const ownerDisplayName =
    user?.full_name ||
    `${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
    user?.username ||
    user?.email ||
    "Owner";
  const ownerEmail = user?.email || "N/A";

  const totalGrounds = useMemo(() => {
    const count = Number(groundCount || 0);
    return Number.isFinite(count) ? count : 0;
  }, [groundCount]);

  useEffect(() => {
    if (!snackbarMessage) return;
    const timer = setTimeout(() => setSnackbarMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [snackbarMessage]);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!canAccessOwnerFeatures(user)) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
        <p className="text-gray-600 mt-2">
          Only admin and approved owners can access this page.
        </p>
      </div>
    );
  }

  const handleGroundCountChange = (value) => {
    setGroundCount(value);
    const count = Number(value || 0);
    const next = [];
    for (let i = 0; i < count; i += 1) {
      next.push({
        name: "",
        sport_type: "",
        price_per_hour: defaultPrice ? Number(defaultPrice) : "",
      });
    }
    setGrounds(next);
  };

  const updateGround = (index, patch) => {
    setGrounds((prev) =>
      prev.map((g, i) => (i === index ? { ...g, ...patch } : g))
    );
  };

  const handleDefaultPriceChange = (value) => {
    setDefaultPrice(value);
    if (!value) return;
    setGrounds((prev) =>
      prev.map((g) => ({ ...g, price_per_hour: Number(value) }))
    );
  };

  const generateSlots = (openTime, closeTime) => {
    if (!openTime || !closeTime) return [];
    const [oh, om] = openTime.split(":").map(Number);
    const [ch, cm] = closeTime.split(":").map(Number);
    let current = oh * 60 + om;
    const end = ch * 60 + cm;
    const slots = [];
    while (current < end) {
      const startH = String(Math.floor(current / 60)).padStart(2, "0");
      const startM = String(current % 60).padStart(2, "0");
      const next = current + 30;
      const endH = String(Math.floor(next / 60)).padStart(2, "0");
      const endM = String(next % 60).padStart(2, "0");
      slots.push({
        slot_start: `${startH}:${startM}`,
        slot_end: `${endH}:${endM}`,
      });
      current = next;
    }
    return slots;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!token) {
      setError("Login required.");
      return;
    }

    const currentUserId = user?.id ?? user?.user_id;
    const targetOwnerId = currentUserId;
    if (!targetOwnerId) {
      setError("Could not resolve current logged-in user.");
      return;
    }

    if (!totalGrounds || grounds.length !== totalGrounds) {
      setError("Please select number of grounds.");
      return;
    }
    if (grounds.some((g) => !g.name || !g.sport_type || !g.price_per_hour)) {
      setError("Fill all ground details.");
      return;
    }

    setIsSubmitting(true);
    try {
      const createPayload = {
        name: form.name,
        location: form.location,
        total_boxes: Number(totalGrounds),
        open_time: form.open_time,
        close_time: form.close_time,
      };

      const turfRes = await fetch(`${BACKEND_BASE_URL}/api/turfs/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(createPayload),
      });
      if (!turfRes.ok) {
        const msg = await turfRes.text();
        throw new Error(msg || "Failed to create turf.");
      }

      let turfId = null;
      const createText = await turfRes.text();
      if (createText) {
        try {
          const turfData = JSON.parse(createText);
          turfId = turfData?.id ?? null;
        } catch {
          turfId = null;
        }
      }

      // If API returns no body, resolve created turf from list.
      if (!turfId) {
        const listRes = await fetch(`${BACKEND_BASE_URL}/api/turfs/`, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        const listText = await listRes.text();
        let list = [];
        if (listText) {
          try {
            const parsed = JSON.parse(listText);
            list = Array.isArray(parsed)
              ? parsed
              : Array.isArray(parsed?.results)
              ? parsed.results
              : Array.isArray(parsed?.turfs)
              ? parsed.turfs
              : [];
          } catch {
            list = [];
          }
        }
        const normalizedOpen = String(form.open_time || "").slice(0, 5);
        const normalizedClose = String(form.close_time || "").slice(0, 5);
        const matched = list
          .filter((t) => {
            const open = String(t?.open_time || "").slice(0, 5);
            const close = String(t?.close_time || "").slice(0, 5);
            return (
              String(t?.name || "") === String(form.name) &&
              String(t?.location || "") === String(form.location) &&
              String(t?.total_boxes ?? "") === String(totalGrounds) &&
              open === normalizedOpen &&
              close === normalizedClose
            );
          })
          .sort((a, b) => Number(b?.id || 0) - Number(a?.id || 0));
        turfId = matched[0]?.id ?? null;
      }

      if (!turfId) {
        throw new Error("Turf created but ID could not be resolved.");
      }

      // Optional image update after create (best effort).
      if (form.image || form.image_url?.trim()) {
        const imageForm = new FormData();
        if (form.image) imageForm.append("image", form.image);
        if (!form.image && form.image_url?.trim()) {
          imageForm.append("image_url", form.image_url.trim());
        }
        await fetch(`${BACKEND_BASE_URL}/api/turfs/${turfId}/`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
          body: imageForm,
        }).catch(() => null);
      }

      const addressRes = await fetch(
        `${BACKEND_BASE_URL}/api/turf-addresses/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ground: turfId,
            street_address: form.street_address,
            city: form.city,
            district: form.district,
            state: form.state,
            country: "India",
            pincode: form.pincode,
            latitude: form.latitude ? Number(form.latitude) : null,
            longitude: form.longitude ? Number(form.longitude) : null,
            region: form.region || null,
          }),
        },
      );
      if (!addressRes.ok) {
        const msg = await addressRes.text();
        throw new Error(msg || "Failed to create address.");
      }

      const createdGrounds = [];
      for (const ground of grounds) {
        const groundRes = await fetch(`${BACKEND_BASE_URL}/api/grounds/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            turf: turfId,
            name: ground.name,
            sport_type: ground.sport_type,
            price_per_hour: Number(ground.price_per_hour),
          }),
        });
        if (!groundRes.ok) {
          const msg = await groundRes.text();
          throw new Error(msg || "Failed to create ground.");
        }
        createdGrounds.push(await groundRes.json());
      }

      const slots = generateSlots(form.open_time, form.close_time);
      for (const ground of createdGrounds) {
        for (const slot of slots) {
          const slotRes = await fetch(`${BACKEND_BASE_URL}/api/slots/`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              ground: ground.id,
              slot_start: slot.slot_start,
              slot_end: slot.slot_end,
            }),
          });
          if (!slotRes.ok) {
            const msg = await slotRes.text();
            throw new Error(msg || "Failed to create slots.");
          }
        }
      }

      setNotice("Turf added successfully.");
      setSnackbarMessage("Turf added successfully.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      dispatch(turfApi.util.invalidateTags([{ type: "Turfs", id: "LIST" }]));
      setForm({
        name: "",
        location: "",
        open_time: "",
        close_time: "",
        street_address: "",
        city: "",
        district: "",
        state: "",
        pincode: "",
        latitude: "",
        longitude: "",
        region: "",
        image: null,
        image_url: "",
      });
      setGroundCount("");
      setDefaultPrice("");
      setGrounds([]);
    } catch (err) {
      setError(err?.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setSnackbarMessage("Fetching current location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        setForm((prev) => ({
          ...prev,
          latitude: latitude.toFixed(6),
          longitude: longitude.toFixed(6),
        }));

        setSnackbarMessage("Location detected successfully.");
      },
      (err) => {
        setError("Location permission denied or unavailable.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
    );
  };

  return (
    <div className="min-h-[70vh] w-full bg-slate-50 pt-10">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 ">
        {snackbarMessage && (
          <div className="fixed top-4 right-4 z-50 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 shadow-lg">
            {snackbarMessage}
          </div>
        )}
        <h1 className="text-3xl font-bold text-slate-900">Add New Turf</h1>
        <p className="mt-2 text-slate-600">
          Create a turf with grounds, address, and auto-generated slots.
        </p>
        <p className="mt-2 flex flex-col rounded-b-sm border border-slate-200 bg-white">
          <span className="items-center  px-4 py-1 text-sm font-semibold text-slate-700">
            Owner: {ownerDisplayName}
          </span>
          <span className="items-center  px-4 py-1 text-sm font-semibold text-slate-700">
            Email: {ownerEmail}
          </span>
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl bg-white p-6 shadow-md"
        >
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {notice && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              {notice}
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Turf Details
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {user?.role === "admin" && (
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-slate-700">
                    Assign Owner
                  </label>
                  <div className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-700">
                    #{user?.id ?? user?.user_id ?? "-"}{" "}
                    {user?.full_name ||
                      `${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
                      user?.email ||
                      "Admin"}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Logged-in admin will be assigned as owner for this turf.
                  </p>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  type="text"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Location
                </label>
                <input
                  type="text"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  required
                />
              </div>
              {/* <div>
                <label className="text-sm font-medium text-slate-700">
                  Total Grounds
                </label>
                <input
                  type="number"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2"
                  value={totalGrounds || ""}
                  readOnly
                />
              </div> */}
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Default Price Per Hour
                </label>
                <input
                  type="number"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  value={defaultPrice}
                  onChange={(e) => handleDefaultPriceChange(e.target.value)}
                  required
                />
                <p className="mt-1 text-xs text-slate-500">
                  Auto-fills price for each ground.
                </p>
              </div>
              <div className="sm:col-span-2 grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Open Time
                  </label>
                  <input
                    type="time"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    value={form.open_time}
                    onChange={(e) =>
                      setForm({ ...form, open_time: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Close Time
                  </label>
                  <input
                    type="time"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    value={form.close_time}
                    onChange={(e) =>
                      setForm({ ...form, close_time: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Turf Image
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      setForm({
                        ...form,
                        image: e.target.files?.[0] || null,
                        image_url: "",
                      })
                    }
                  />
                  <input
                    type="url"
                    value={form.image_url}
                    onChange={(e) => {
                      if (form.image && imageInputRef.current) {
                        imageInputRef.current.value = "";
                      }
                      setForm({
                        ...form,
                        image: null,
                        image_url: e.target.value,
                      });
                    }}
                    placeholder={
                      form.image
                        ? `${form.image.name}`
                        : "Paste image URL or choose file"
                    }
                    className="min-w-52 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Turf Image
                  </button>
                  {form.image ? (
                    <button
                      type="button"
                      onClick={() => {
                        setForm({ ...form, image: null, image_url: "" });
                        if (imageInputRef.current) {
                          imageInputRef.current.value = "";
                        }
                      }}
                      className="rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  If both file and URL are set, uploaded file is used first.
                </p>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Ground Details
            </h2>
            <div className="mt-4">
              <label className="text-sm font-medium text-slate-700">
                Number of Grounds
              </label>
              <select
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                value={groundCount}
                onChange={(e) => handleGroundCountChange(e.target.value)}
                required
              >
                <option value="">Select</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
              </select>
            </div>

            <div className="mt-4 space-y-4">
              {grounds.map((ground, idx) => (
                <div
                  key={`ground-${idx}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <h3 className="text-sm font-semibold text-slate-800">
                    Ground {idx + 1}
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="text-xs font-medium text-slate-600">
                        Ground Name
                      </label>
                      <input
                        type="text"
                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                        value={ground.name}
                        onChange={(e) =>
                          updateGround(idx, { name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-600">
                        Sport Type
                      </label>
                      <select
                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                        value={ground.sport_type}
                        onChange={(e) =>
                          updateGround(idx, { sport_type: e.target.value })
                        }
                        required
                      >
                        <option value="">Select sport</option>
                        <option value="cricket_football">
                          Cricket & Football
                        </option>
                        <option value="tennis">Tennis</option>
                        <option value="badminton">Badminton</option>
                        <option value="basketball">Basketball</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-600">
                        Price Per Hour
                      </label>
                      <input
                        type="number"
                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                        value={ground.price_per_hour}
                        onChange={(e) =>
                          updateGround(idx, {
                            price_per_hour: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Turf Location
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-slate-700">
                  Street Address
                </label>
                <input
                  type="text"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  value={form.street_address}
                  onChange={(e) =>
                    setForm({ ...form, street_address: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">
                  City
                </label>
                <input
                  type="text"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">
                  District
                </label>
                <input
                  type="text"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  value={form.district}
                  onChange={(e) =>
                    setForm({ ...form, district: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">
                  State
                </label>
                <input
                  type="text"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Pincode
                </label>
                <input
                  type="text"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  value={form.pincode}
                  onChange={(e) =>
                    setForm({ ...form, pincode: e.target.value })
                  }
                  required
                />
                <div className="sm:col-span-2">
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    className="mb-3 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    📍 Use Current Location
                  </button>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    value={form.latitude}
                    onChange={(e) =>
                      setForm({ ...form, latitude: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    value={form.longitude}
                    onChange={(e) =>
                      setForm({ ...form, longitude: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Region
                  </label>
                  <input
                    type="text"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    value={form.region}
                    onChange={(e) =>
                      setForm({ ...form, region: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {isSubmitting ? "Adding..." : "Add Turf & Grounds"}
          </button>
        </form>
      </div>
    </div>
  );
}
