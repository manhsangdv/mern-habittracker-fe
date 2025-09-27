"use client";

import { useEffect, useState } from "react";
import { api } from "../services/api";

// --------- UI helper -------- -
const Pill = ({ children, className = "" }) => (
  <span className={`px-2 py-1 rounded-full text-xs font-medium ${className}`}>{children}</span>
);

export default function Home() {
  // ---------- CRUD + LIST ----------
  const [form, setForm] = useState({ name: "", category: "", targetPerWeek: 3 });
  const [data, setData] = useState({ items: [], page: 1, pages: 1 });
  const [query, setQuery] = useState({ status: "all", category: "", page: 1, limit: 8 });
  const [stats, setStats] = useState({ done: 0, notDone: 0 });

  // ---------- STATS MODAL ----------
  const [showStats, setShowStats] = useState(false);
  const [viewMode, setViewMode] = useState("week"); // 'week' | 'month'
  const [weeklyStats, setWeeklyStats] = useState(null);   // { series, done, total }
  const [monthlyStats, setMonthlyStats] = useState(null); // { range:{start,end}, series:[{date,count}], done, total }
  const [loadingWeekly, setLoadingWeekly] = useState(false);
  const [loadingMonthly, setLoadingMonthly] = useState(false);

  // ---------- LIST ----------
  const fetchList = async () => {
    const params = { page: query.page, limit: query.limit };
    if (query.status !== "all") params.status = query.status;
    if (query.category) params.category = query.category;
    const res = await api.get("/habits", { params });
    setData(res.data);
  };

  const fetchStats = async () => {
    const res = await api.get("/habits/stats/summary");
    setStats(res.data);
  };

  useEffect(() => { fetchList(); }, [query]);
  useEffect(() => { fetchStats(); }, [data]);

  // ---------- FETCH detail stats ----------
  const fetchWeeklyStats = async () => {
    try {
      setLoadingWeekly(true);
      const res = await api.get("/habits/stats/weekly");
      setWeeklyStats(res.data);
    } finally {
      setLoadingWeekly(false);
    }
  };

  const fetchMonthlyStats = async () => {
    try {
      setLoadingMonthly(true);
      const res = await api.get("/habits/stats/monthly");
      setMonthlyStats(res.data);
    } finally {
      setLoadingMonthly(false);
    }
  };

  // Mở modal: preload CẢ 2 để đổi tab mượt
  const openStatsModal = async () => {
    setShowStats(true);
    // tải song song, không chặn UI
    fetchWeeklyStats();
    fetchMonthlyStats();
  };

  // Khi đổi tab, nếu tab chưa có dữ liệu thì tải bổ sung
  const onSwitchWeek = () => {
    setViewMode("week");
    if (!weeklyStats) fetchWeeklyStats();
  };
  const onSwitchMonth = () => {
    setViewMode("month");
    if (!monthlyStats) fetchMonthlyStats();
  };

  // ---------- CRUD ----------
  const onCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await api.post("/habits", form);
    setForm({ name: "", category: "", targetPerWeek: 3 });
    setQuery({ ...query, page: 1 });
  };

  const onToggle = async (id) => {
    await api.post(`/habits/${id}/toggle`);
    fetchList();
  };

  const onDelete = async (id) => {
    await api.delete(`/habits/${id}`);
    fetchList();
  };

  // ---------- Safe % helpers ----------
  // Tính tỷ lệ hoàn thành dựa trên số thói quen đã hoàn thành / tổng số thói quen
  const weeklyDone = weeklyStats?.done ?? 0;
  const weeklyTotal = weeklyStats?.total ?? 0;
  const weeklyRate = weeklyTotal ? ((weeklyDone / weeklyTotal) * 100).toFixed(1) : "0.0";

  const monthlyDone = monthlyStats?.done ?? 0;
  const monthlyTotal = monthlyStats?.total ?? 0;
  const monthlyRate = monthlyTotal ? ((monthlyDone / monthlyTotal) * 100).toFixed(1) : "0.0";

  return (
    <div className="min-h-screen w-full bg-gradient-to-tr from-blue-50 via-emerald-50 to-pink-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 text-text-light dark:text-text-dark transition-colors duration-500 flex flex-col items-center justify-center">
      <div className="w-full max-w-5xl px-2 md:px-8 py-8 flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col items-center justify-center mb-4 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-emerald-500 to-pink-500 dark:from-blue-400 dark:via-emerald-400 dark:to-pink-400 tracking-tight flex items-center gap-3 drop-shadow-lg text-center">
            <span className="animate-bounce">🎯</span>
            <span>Habit Tracker</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mt-3 animate-fade-in text-center font-medium">Theo dõi thói quen hằng ngày</p>
        </div>

        {/* Add */}
        <div className="bg-white/90 dark:bg-slate-800/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6 animate-fade-in flex flex-col gap-4 items-center">
          <h2 className="text-2xl font-bold text-text-light dark:text-text-dark flex items-center gap-2 mb-2"><span className="text-emerald-500">➕</span>Thêm thói quen mới</h2>
          <form onSubmit={onCreate} className="w-full flex flex-col sm:flex-row gap-3 items-center justify-center">
            <input
              className="flex-1 min-w-[180px] px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary outline-none bg-white dark:bg-slate-800 text-text-light dark:text-text-dark"
              placeholder="Tên thói quen (vd: Đọc sách, Thiền, Học ngoại ngữ,...)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              className="min-w-[120px] px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary outline-none bg-white dark:bg-slate-800 text-text-light dark:text-text-dark"
              placeholder="Danh mục"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-400 via-emerald-400 to-pink-400 hover:scale-105 transition-transform text-white font-semibold shadow-lg flex items-center gap-2">
              <span>✨</span>Thêm
            </button>
          </form>
        </div>

        {/* Summary + Filters */}
        <div className="bg-white/90 dark:bg-slate-800/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6 animate-fade-in flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-row items-center gap-8 w-full md:w-auto justify-center">
            <div className="text-center animate-fade-in">
              <div className="text-4xl font-extrabold text-emerald-500 drop-shadow-lg">{stats.done}</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Hoàn thành</div>
            </div>
            <div className="text-center animate-fade-in">
              <div className="text-4xl font-extrabold text-amber-500 drop-shadow-lg">{stats.notDone}</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Chưa hoàn thành</div>
            </div>
            <button
              onClick={openStatsModal}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-400 via-emerald-400 to-pink-400 hover:scale-105 transition-transform text-white font-semibold shadow-lg flex items-center gap-2"
            >
              <span>📊</span>Thống kê
            </button>
          </div>
          <div className="flex flex-row items-center gap-3 w-full md:w-auto justify-center">
            <select
              value={query.status}
              onChange={(e) => setQuery({ ...query, status: e.target.value, page: 1 })}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-primary bg-white dark:bg-slate-800 text-text-light dark:text-text-dark"
            >
              <option value="all">Tất cả</option>
              <option value="false">Chưa hoàn thành</option>
              <option value="true">Đã hoàn thành</option>
            </select>
            <input
              placeholder="Lọc theo danh mục"
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-primary bg-white dark:bg-slate-800 text-text-light dark:text-text-dark"
              value={query.category}
              onChange={(e) => setQuery({ ...query, category: e.target.value, page: 1 })}
            />
          </div>
        </div>

        {/* List */}
        <div className="bg-white/90 dark:bg-slate-800/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6 mb-8 animate-fade-in">
          <h2 className="text-2xl font-bold text-text-light dark:text-text-dark mb-4 flex items-center gap-2"><span className="text-blue-400">📋</span>Danh sách thói quen</h2>

          {data.items.length === 0 ? (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400">
              <div className="text-5xl mb-2">📝</div>
              Chưa có thói quen nào. Hãy thêm thói quen đầu tiên!
            </div>
          ) : (
            <div className="grid gap-4">
              {data.items.map((h, idx) => (
                <div
                  key={h._id}
                  className={`flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/60 shadow-md hover:scale-[1.02] hover:shadow-xl transition-all duration-300 animate-fade-in cursor-pointer group`}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  onClick={(e) => {
                    // Nếu bấm vào nút xóa thì không toggle
                    if (e.target.closest('.btn-delete')) return;
                    onToggle(h._id);
                  }}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={h.completed}
                      readOnly
                      className="w-5 h-5 text-primary rounded focus:ring-primary accent-emerald-500 pointer-events-none"
                    />
                    <div className="flex items-center gap-2">
                      <span className={`font-medium transition-colors duration-300 ${h.completed ? "line-through text-slate-500 dark:text-slate-400" : "text-text-light dark:text-text-dark"}`}>
                        {h.name}
                      </span>
                      {h.category && <Pill className="bg-gradient-to-r from-blue-100 via-emerald-100 to-pink-100 text-primary-dark dark:bg-gradient-to-r dark:from-blue-900 dark:via-emerald-900 dark:to-pink-900 dark:text-accent shadow-sm">{h.category}</Pill>}
                    </div>
                  </div>
                  <button
                    onClick={() => onDelete(h._id)}
                    className="btn-delete px-3 py-1 rounded-lg text-red-500 hover:bg-red-500 hover:text-white transition-colors duration-200 shadow-sm"
                  >
                    🗑 Xóa
                  </button>
                </div>
              ))}
            </div>
          )}

          {data.pages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-6">
              <button
                disabled={data.page <= 1}
                onClick={() => setQuery({ ...query, page: data.page - 1 })}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                ← Trước
              </button>
              <span className="px-4 py-2 text-slate-600 dark:text-slate-400">
                Trang {data.page}/{data.pages}
              </span>
              <button
                disabled={data.page >= data.pages}
                onClick={() => setQuery({ ...query, page: data.page + 1 })}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                Sau →
              </button>
            </div>
          )}
        </div>

        {/* --------- MODAL: Stats --------- */}
        {showStats && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto border border-slate-200 dark:border-slate-700 animate-fade-in">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-text-light dark:text-text-dark">📊 Thống kê chi tiết</h2>
                  <button onClick={() => setShowStats(false)} className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 text-2xl">
                    ×
                  </button>
                </div>

                {/* Switch */}
                <div className="flex gap-2 mb-6">
                  <button
                    onClick={onSwitchWeek}
                    className={`px-4 py-2 rounded-xl font-medium ${
                      viewMode === "week" ? "bg-primary text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    Xem tuần
                  </button>
                  <button
                    onClick={onSwitchMonth}
                    className={`px-4 py-2 rounded-xl font-medium ${
                      viewMode === "month" ? "bg-emerald-600 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    Xem tháng
                  </button>
                </div>

                {/* WEEK */}
                {viewMode === "week" && (
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-text-light dark:text-text-dark">📅 Thống kê tuần này</h3>
                    {loadingWeekly ? (
                      <div className="text-center py-6 text-slate-500 dark:text-slate-400">Đang tải…</div>
                    ) : weeklyStats ? (
                      <div className="bg-primary/10 rounded-xl p-4">
                        <div className="text-center mb-3">
                          <div className="text-3xl font-bold text-primary-dark">{weeklyDone}</div>
                          <div className="text-sm text-slate-600 dark:text-slate-400">
                            Tỷ lệ hoàn thành tuần: <b>{weeklyRate}%</b>
                          </div>
                        </div>
                        <div className="grid grid-cols-7 gap-2">
                          {weeklyStats.series.map((d) => {
                            const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
                            const dayIdx = new Date(d.date).getDay();
                            return (
                              <div key={d.date} className="text-center">
                                <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">{dayNames[dayIdx]}</div>
                                <div
                                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium ${
                                    d.count > 0 ? "bg-emerald-500 text-white" : "bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300"
                                  }`}
                                >
                                  {d.count}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-slate-500 dark:text-slate-400">Không có dữ liệu</div>
                    )}
                  </div>
                )}

                {/* MONTH */}
                {viewMode === "month" && (
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-text-light dark:text-text-dark">📈 Thống kê tháng này</h3>
                    {loadingMonthly ? (
                      <div className="text-center py-6 text-slate-500 dark:text-slate-400">Đang tải…</div>
                    ) : monthlyStats ? (
                      <div className="bg-emerald-500/10 rounded-xl p-4">
                        <div className="text-center mb-3">
                          <div className="text-3xl font-bold text-emerald-600">{monthlyDone}</div>
                          <div className="text-sm text-slate-600 dark:text-slate-400">
                            Tỷ lệ hoàn thành tháng: <b>{monthlyRate}%</b>
                          </div>
                          {monthlyStats.range?.start && monthlyStats.range?.end && (
                            <div className="text-xs text-slate-500 mt-1">
                              {new Date(monthlyStats.range.start).toLocaleDateString("vi-VN")} —{" "}
                              {new Date(monthlyStats.range.end).toLocaleDateString("vi-VN")}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-slate-500 dark:text-slate-400">Không có dữ liệu</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}