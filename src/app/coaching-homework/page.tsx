"use client";

import { useEffect, useMemo, useState } from "react";

interface Homework {
  id: string;
  number: number;
  title: string;
  done: boolean;
  created_at: string;
}

interface Item {
  id: string;
  homework_id: string;
  parent_item_id: string | null;
  text: string;
  done: boolean;
  created_at: string;
}

const inputClass =
  "w-full px-4 py-3 rounded-xl bg-brand-card border border-brand-accent/30 text-white placeholder-slate-500 focus:outline-none focus:border-brand-accent transition-colors";

const TABLE_HEADERS = ["שם", "חוזקות", "חולשות", "פחדים", "מה יגרום לשינוי", "עיסוק מתאים"];
const TABLE_SEP = "|||";

export default function CoachingHomeworkPage() {
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newItemText, setNewItemText] = useState<Record<string, string>>({});
  const [newSubItemText, setNewSubItemText] = useState<Record<string, string>>({});
  const [openItemId, setOpenItemId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/coaching-homework/homeworks");
    if (res.status === 401) {
      setLocked(true);
      setLoading(false);
      return;
    }
    const data = await res.json();
    setLocked(false);
    setHomeworks(data.homeworks ?? []);
    setItems(data.items ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/coaching-homework/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).catch(() => null);
    if (res?.ok) {
      setPassword("");
      load();
    } else {
      setLoginError(res?.status === 401 ? "הסיסמה לא נכונה" : "משהו השתבש, אפשר לנסות שוב");
    }
  }

  const itemsByHomework = useMemo(() => {
    const map = new Map<string, Item[]>();
    for (const it of items) {
      if (it.parent_item_id) continue;
      if (!map.has(it.homework_id)) map.set(it.homework_id, []);
      map.get(it.homework_id)!.push(it);
    }
    return map;
  }, [items]);

  const subItemsByParent = useMemo(() => {
    const map = new Map<string, Item[]>();
    for (const it of items) {
      if (!it.parent_item_id) continue;
      if (!map.has(it.parent_item_id)) map.set(it.parent_item_id, []);
      map.get(it.parent_item_id)!.push(it);
    }
    return map;
  }, [items]);

  const nextNumber = useMemo(
    () => homeworks.reduce((m, hw) => Math.max(m, hw.number), 0) + 1,
    [homeworks]
  );

  async function addHomework(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const res = await fetch("/api/coaching-homework/homeworks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ number: nextNumber, title: newTitle }),
    });
    if (res.ok) {
      setNewTitle("");
      load();
    }
  }

  async function toggleHomeworkDone(hw: Homework) {
    setHomeworks((prev) =>
      prev.map((h) => (h.id === hw.id ? { ...h, done: !h.done } : h))
    );
    await fetch(`/api/coaching-homework/homeworks/${hw.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !hw.done }),
    });
  }

  async function addItem(homeworkId: string, e: React.FormEvent) {
    e.preventDefault();
    const text = (newItemText[homeworkId] ?? "").trim();
    if (!text) return;
    const res = await fetch("/api/coaching-homework/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ homework_id: homeworkId, text }),
    });
    if (res.ok) {
      setNewItemText((prev) => ({ ...prev, [homeworkId]: "" }));
      load();
    }
  }

  async function addSubItem(homeworkId: string, parentItemId: string, e: React.FormEvent) {
    e.preventDefault();
    const text = (newSubItemText[parentItemId] ?? "").trim();
    if (!text) return;
    const res = await fetch("/api/coaching-homework/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ homework_id: homeworkId, text, parent_item_id: parentItemId }),
    });
    if (res.ok) {
      setNewSubItemText((prev) => ({ ...prev, [parentItemId]: "" }));
      load();
    }
  }

  async function toggleItemDone(item: Item) {
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, done: !it.done } : it))
    );
    await fetch(`/api/coaching-homework/items/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !item.done }),
    });
  }

  async function removeItem(item: Item) {
    setItems((prev) => prev.filter((it) => it.id !== item.id));
    await fetch(`/api/coaching-homework/items/${item.id}`, { method: "DELETE" });
  }

  if (locked) {
    return (
      <main className="min-h-screen bg-brand-bg py-10 px-4 flex items-center justify-center" dir="rtl">
        <form onSubmit={login} className="w-full max-w-sm space-y-4">
          <h1 className="text-2xl font-black text-white">שיעורי בית - אימון אישי</h1>
          <label htmlFor="homework-password" className="block text-slate-300 text-sm">
            סיסמה
          </label>
          <input
            id="homework-password"
            type="password"
            autoComplete="current-password"
            autoFocus
            required
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
          {loginError && (
            <p role="alert" className="text-red-400 text-sm">
              {loginError}
            </p>
          )}
          <button
            type="submit"
            className="w-full px-5 py-3 rounded-xl bg-gradient-to-l from-brand-accent-2 to-brand-accent text-white font-bold text-sm hover:opacity-90 transition-opacity"
          >
            כניסה
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-brand-bg py-10 px-4" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-black text-white mb-1">שיעורי בית - אימון אישי</h1>
        <p className="text-slate-400 text-sm mb-8">
          הדף הזה אישי - המאמן רואה אותו רק דרך קישור נפרד לצפייה בלבד.
        </p>

        <form onSubmit={addHomework} className="flex gap-2 mb-8">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={`שיעורי בית מספר ${nextNumber} - כותרת המשימה`}
            className={inputClass}
          />
          <button
            type="submit"
            className="px-5 py-3 rounded-xl bg-gradient-to-l from-brand-accent-2 to-brand-accent text-white font-bold text-sm hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            שיעור בית חדש
          </button>
        </form>

        {loading && <p className="text-slate-400">טוען...</p>}
        {!loading && homeworks.length === 0 && (
          <p className="text-slate-400">עדיין אין שיעורי בית. הוסף למעלה.</p>
        )}

        <div className="space-y-3">
          {homeworks.map((hw) => {
            const hwItems = itemsByHomework.get(hw.id) ?? [];
            const isOpen = openId === hw.id;
            return (
              <div
                key={hw.id}
                className="rounded-xl bg-brand-card border border-brand-accent/20 overflow-hidden"
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={hw.done}
                    onChange={() => toggleHomeworkDone(hw)}
                    className="w-5 h-5 accent-brand-accent shrink-0"
                  />
                  <button
                    onClick={() => setOpenId(isOpen ? null : hw.id)}
                    className={`flex-1 text-right text-sm font-bold ${
                      hw.done ? "text-slate-500 line-through" : "text-white"
                    }`}
                  >
                    שיעורי בית מספר {hw.number} - {hw.title}
                  </button>
                  <button
                    onClick={() => setOpenId(isOpen ? null : hw.id)}
                    className="text-slate-400 text-xs shrink-0"
                  >
                    {isOpen ? "סגירה ▲" : `רשימה (${hwItems.length}) ▼`}
                  </button>
                </div>

                {isOpen && (() => {
                  const isMashovSynced =
                    hwItems.length > 0 && hwItems.every((it) => it.text.includes(TABLE_SEP));
                  return (
                  <div className="px-4 pb-4 pt-1 border-t border-brand-accent/10 space-y-2">
                    {isMashovSynced && (
                      <p className="text-slate-500 text-xs pb-1">
                        מתעדכן אוטומטית מתוך /mashov - לא ניתן לערוך כאן
                      </p>
                    )}
                    {hwItems.some((it) => it.text.includes(TABLE_SEP)) ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm border-collapse">
                          <thead>
                            <tr className="bg-brand-bg text-slate-300">
                              {TABLE_HEADERS.map((h) => (
                                <th
                                  key={h}
                                  className="text-right px-3 py-2 font-medium whitespace-nowrap border-b border-brand-accent/20"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {hwItems.map((item) => {
                              const cells = item.text.split(TABLE_SEP);
                              return (
                                <tr key={item.id} className="align-top border-b border-brand-accent/10">
                                  {cells.map((cell, i) => (
                                    <td
                                      key={i}
                                      className={`px-3 py-2 min-w-[160px] ${
                                        item.done ? "text-slate-500" : "text-slate-200"
                                      } ${i === 0 ? "font-bold text-white whitespace-nowrap" : ""}`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      hwItems.map((item) => {
                        const subItems = subItemsByParent.get(item.id) ?? [];
                        const isSubOpen = openItemId === item.id;
                        const isRealItem = !item.id.startsWith("mashov-");
                        return (
                          <div key={item.id} className="rounded-lg bg-brand-bg overflow-hidden">
                            <div className="flex items-center gap-3 px-3 py-2">
                              <input
                                type="checkbox"
                                checked={item.done}
                                onChange={() => toggleItemDone(item)}
                                className="w-4 h-4 accent-brand-accent shrink-0"
                              />
                              <span
                                className={`flex-1 text-sm ${
                                  item.done ? "text-slate-500 line-through" : "text-slate-200"
                                }`}
                              >
                                {item.text}
                              </span>
                              {isRealItem && (
                                <button
                                  onClick={() => setOpenItemId(isSubOpen ? null : item.id)}
                                  className="text-slate-500 hover:text-brand-accent text-xs shrink-0"
                                >
                                  {isSubOpen ? "סגירה ▲" : `תתי-סעיפים (${subItems.length}) ▼`}
                                </button>
                              )}
                              <button
                                onClick={() => removeItem(item)}
                                className="text-slate-500 hover:text-red-400 text-xs shrink-0"
                              >
                                מחיקה
                              </button>
                            </div>

                            {isRealItem && isSubOpen && (
                              <div className="px-3 pb-3 pt-1 mr-6 border-r-2 border-brand-accent/20 space-y-2">
                                {subItems.map((sub) => (
                                  <div
                                    key={sub.id}
                                    className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-brand-card"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={sub.done}
                                      onChange={() => toggleItemDone(sub)}
                                      className="w-4 h-4 accent-brand-accent shrink-0"
                                    />
                                    <span
                                      className={`flex-1 text-sm ${
                                        sub.done ? "text-slate-500 line-through" : "text-slate-300"
                                      }`}
                                    >
                                      {sub.text}
                                    </span>
                                    <button
                                      onClick={() => removeItem(sub)}
                                      className="text-slate-500 hover:text-red-400 text-xs shrink-0"
                                    >
                                      מחיקה
                                    </button>
                                  </div>
                                ))}
                                <form
                                  onSubmit={(e) => addSubItem(hw.id, item.id, e)}
                                  className="flex gap-2"
                                >
                                  <input
                                    value={newSubItemText[item.id] ?? ""}
                                    onChange={(e) =>
                                      setNewSubItemText((prev) => ({ ...prev, [item.id]: e.target.value }))
                                    }
                                    placeholder="תת-סעיף חדש..."
                                    className={`${inputClass} py-1.5 text-sm`}
                                  />
                                  <button
                                    type="submit"
                                    className="px-3 py-1.5 rounded-lg bg-gradient-to-l from-brand-accent-2 to-brand-accent text-white font-bold text-xs hover:opacity-90 transition-opacity whitespace-nowrap"
                                  >
                                    הוספה
                                  </button>
                                </form>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}

                    {!isMashovSynced && (
                      <form
                        onSubmit={(e) => addItem(hw.id, e)}
                        className="flex gap-2 pt-1"
                      >
                        <input
                          value={newItemText[hw.id] ?? ""}
                          onChange={(e) =>
                            setNewItemText((prev) => ({ ...prev, [hw.id]: e.target.value }))
                          }
                          placeholder="סעיף חדש ברשימה..."
                          className={`${inputClass} py-2`}
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-lg bg-gradient-to-l from-brand-accent-2 to-brand-accent text-white font-bold text-xs hover:opacity-90 transition-opacity whitespace-nowrap"
                        >
                          הוספה
                        </button>
                      </form>
                    )}
                  </div>
                  );
                })()}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
