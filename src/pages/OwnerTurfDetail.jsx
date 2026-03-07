import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router-dom";
import { useGetTurfDetailQuery, useGetTurfsQuery } from "../services/turfApi";
import { isApprovedOwner } from "../utils/accessControl";

const getOwnerIdCandidates = (turf) =>
  [
    turf?.owner?.id,
    turf?.owner_id,
    turf?.owner,
    turf?.created_by?.id,
    turf?.created_by_id,
    turf?.user?.id,
    turf?.user_id,
    turf?.added_by?.id,
    turf?.added_by_id,
  ]
    .filter((v) => v != null)
    .map((v) => String(v));

export default function OwnerTurfDetail() {
  const user = useSelector((state) => state.auth.user);
  const ownerId = user?.id ?? user?.user_id;
  const { turfId } = useParams();

  const { data: turfsData, isLoading: isTurfsLoading } = useGetTurfsQuery();
  const { data: turfDetail, isLoading: isDetailLoading } = useGetTurfDetailQuery(turfId, {
    skip: !turfId,
  });

  const turfs = useMemo(() => {
    if (Array.isArray(turfsData)) return turfsData;
    if (Array.isArray(turfsData?.turfs)) return turfsData.turfs;
    if (Array.isArray(turfsData?.results)) return turfsData.results;
    return [];
  }, [turfsData]);

  const turfFromList = useMemo(
    () => turfs.find((t) => String(t?.id) === String(turfId)) || null,
    [turfId, turfs]
  );

  const isOwnerOfTurf = useMemo(() => {
    if (!ownerId) return false;
    const fromDetail = turfDetail ? getOwnerIdCandidates(turfDetail) : [];
    const fromList = turfFromList ? getOwnerIdCandidates(turfFromList) : [];
    return [...fromDetail, ...fromList].includes(String(ownerId));
  }, [ownerId, turfDetail, turfFromList]);

  if (!user) return <Navigate to="/" replace />;
  if (!isApprovedOwner(user)) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
        <p className="text-gray-600 mt-2">Only approved owners can access this page.</p>
      </div>
    );
  }

  if (!isDetailLoading && !isTurfsLoading && turfDetail && !isOwnerOfTurf) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Unauthorized</h1>
        <p className="text-gray-600 mt-2">This turf does not belong to your account.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] w-full bg-linear-to-b from-slate-50 via-white to-slate-50 pt-10">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">Turf Detail</h1>
            <p className="text-slate-600">Open detail page or grounds page.</p>
          </div>
          <Link
            to="/owner/turfs"
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Back to Turfs
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Turf Detail</h3>
            <p className="mt-2 text-sm text-slate-600">
              View and edit turf name, location, status, and timings.
            </p>
            <Link
              to={`/owner/turfs/${turfId}/detail`}
              className="mt-4 inline-flex rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              View Turf Detail
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">All Grounds</h3>
            <p className="mt-2 text-sm text-slate-600">
              Add new ground and manage all grounds for this turf.
            </p>
            <Link
              to={`/owner/turfs/${turfId}/grounds`}
              className="mt-4 inline-flex rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              View Add Grounds
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
