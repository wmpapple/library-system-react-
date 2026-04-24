import { useEffect, useState } from "react";
import Modal from "../components/Modal";
import { parseUser } from "../lib/auth";
import { api } from "../lib/api";

export default function BooksPage() {
  const isAdmin = parseUser()?.role === "admin";
  const [books, setBooks] = useState([]);
  const [query, setQuery] = useState({ title: "", author: "", category: "", isbn: "" });
  const [mode, setMode] = useState("");
  const [draft, setDraft] = useState({ title: "", author: "", isbn: "", total_copies: 1, category: "综合", available_copies: 1 });

  const fetchBooks = () => api.get("/books/").then((res) => setBooks(res.data));
  useEffect(() => { fetchBooks(); }, []);

  const filtered = books.filter((book) =>
    book.title.toLowerCase().includes(query.title.toLowerCase()) &&
    book.author.toLowerCase().includes(query.author.toLowerCase()) &&
    (book.category || "").toLowerCase().includes(query.category.toLowerCase()) &&
    book.isbn.toLowerCase().includes(query.isbn.toLowerCase())
  );

  async function saveBook() {
    try {
      if (mode === "create") {
        await api.post("/books/", { ...draft, available_copies: draft.total_copies });
      } else {
        const { id, ...payload } = draft;
        await api.put(`/books/${id}`, payload);
      }
      setMode("");
      fetchBooks();
    } catch (error) {
      alert(error.response?.data?.detail || "保存失败。");
    }
  }

  return (
    <div className="stack">
      <div className="toolbar">
        <div className="filters">
          {["title", "author", "category", "isbn"].map((key) => (
            <input
              key={key}
              placeholder={{ title: "书名", author: "作者", category: "分类", isbn: "ISBN" }[key]}
              value={query[key]}
              onChange={(e) => setQuery((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          ))}
        </div>
        {isAdmin && <button className="primary" onClick={() => { setDraft({ title: "", author: "", isbn: "", total_copies: 1, category: "综合", available_copies: 1 }); setMode("create"); }}>新增图书</button>}
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>书名</th><th>作者</th><th>分类</th><th>库存</th><th>操作</th></tr>
            </thead>
            <tbody>
              {filtered.map((book) => (
                <tr key={book.id}>
                  <td>#{book.id}</td>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.category || "综合"}</td>
                  <td>{book.available_copies} / {book.total_copies}</td>
                  <td className="actions">
                    <button
                      className="ghost"
                      disabled={book.available_copies <= 0}
                      onClick={async () => {
                        try {
                          await api.post("/borrow/", {
                            book_id: book.id,
                            due_at: new Date(Date.now() + 2 * 60 * 1000).toISOString()
                          });
                          fetchBooks();
                        } catch (error) {
                          alert(error.response?.data?.detail || "借阅失败。");
                        }
                      }}
                    >
                      {book.available_copies > 0 ? "借阅" : "缺货"}
                    </button>
                    {isAdmin && <button className="ghost" onClick={() => { setDraft(book); setMode("edit"); }}>编辑</button>}
                    {isAdmin && <button className="ghost danger" onClick={async () => {
                      if (!window.confirm(`确认删除《${book.title}》吗？`)) return;
                      await api.delete(`/books/${book.id}`);
                      fetchBooks();
                    }}>删除</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty">没有匹配的图书。</div>}
        </div>
      </section>
      {mode && (
        <Modal title={mode === "create" ? "新增图书" : "编辑图书"} onClose={() => setMode("")}>
          <div className="form-grid">
            <label>书名<input value={draft.title} onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))} /></label>
            <label>作者<input value={draft.author} onChange={(e) => setDraft((prev) => ({ ...prev, author: e.target.value }))} /></label>
            <label>ISBN<input value={draft.isbn} onChange={(e) => setDraft((prev) => ({ ...prev, isbn: e.target.value }))} /></label>
            <label>总册数<input type="number" min="1" value={draft.total_copies} onChange={(e) => setDraft((prev) => ({ ...prev, total_copies: Number(e.target.value) }))} /></label>
            <label>分类<input value={draft.category || ""} onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))} /></label>
          </div>
          <button className="primary full" onClick={saveBook}>保存</button>
        </Modal>
      )}
    </div>
  );
}
