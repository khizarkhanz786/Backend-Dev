import { useEffect, useState,useMemo} from "react";
import axios from "axios";

const API_URL = "http://localhost:5500/api/products";

const emptyForm = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Fetch products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      setProducts(res.data.data || []);
    } catch (err) {
      console.error(err);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Search products
  const filteredProducts = useMemo(() => {
    return products.filter((item) =>
      `${item.name} ${item.category}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [products, search]);

  // Dashboard statistics
  const totalStock = products.reduce(
    (total, item) => total + Number(item.stock || 0),
    0
  );

  const inventoryValue = products.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.stock || 0),
    0
  );

  const lowStock = products.filter(
    (item) => Number(item.stock || 0) <= 5
  ).length;

  // Form handling
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setEditId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const handleEdit = (item) => {
    setEditId(item._id);
    setForm({
      name: item.name || "",
      price: item.price ?? "",
      category: item.category || "",
      stock: item.stock ?? "",
      description: item.description || "",
    });
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditId(null);
    setForm(emptyForm);
    setError("");
  };

  // Add / Update product
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock || 0),
    };

    try {
      if (editId) {
        await axios.put(`${API_URL}/${editId}`, payload);
        setNotice("Product updated successfully!");
      } else {
        await axios.post(API_URL, payload);
        setNotice("Product added successfully!");
      }

      setModalOpen(false);
      setEditId(null);
      setForm(emptyForm);
      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete confirmation
  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      await axios.delete(`${API_URL}/${deleteTarget._id}`);
      setDeleteTarget(null);
      setNotice("Product deleted successfully!");
      await fetchProducts();
    } catch (err) {
      setNotice("Unable to delete product.");
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  // Clear success message
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const formatPrice = (value) =>
    Number(value || 0).toLocaleString("en-PK");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-slate-950 text-white lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-7">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-xl font-bold">
            P
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide">Productly</h1>
            <p className="text-xs text-slate-400">Management System</p>
          </div>
        </div>

        <div className="px-5 py-7">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          <div className="flex items-center gap-3 rounded-xl bg-indigo-500/15 px-4 py-3 text-sm font-semibold text-indigo-300">
            <span className="text-lg">▦</span>
            Products
          </div>

          <div className="mt-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400">
            <span>▤</span>
            Inventory
            <span className="ml-auto text-xs">Soon</span>
          </div>

          <div className="mt-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400">
            <span>◷</span>
            Reports
            <span className="ml-auto text-xs">Soon</span>
          </div>
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500 font-bold">
              A
            </div>
            <div>
              <p className="text-sm font-semibold">Administrator</p>
              <p className="text-xs text-slate-400">Manage your store</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-h-screen lg:ml-64">

        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-md sm:px-8">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Product Management
            </h2>
            <p className="hidden text-xs text-slate-500 sm:block">
              Workspace / Products
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">Admin</p>
              <p className="text-xs text-slate-400">Administrator</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              A
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl p-5 sm:p-8">

          {/* PAGE HEADING */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Products
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Manage, organize and monitor your product inventory.
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-95"
            >
              <span className="text-xl">+</span>
              Add New Product
            </button>
          </div>

          {/* STATISTICS */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">Total Products</p>
                <span className="rounded-xl bg-indigo-50 p-3 text-xl text-indigo-600">▦</span>
              </div>
              <h2 className="mt-4 text-3xl font-bold">{products.length}</h2>
              <p className="mt-1 text-xs text-slate-400">Products in catalog</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">Total Stock</p>
                <span className="rounded-xl bg-emerald-50 p-3 text-xl text-emerald-600">▤</span>
              </div>
              <h2 className="mt-4 text-3xl font-bold">{formatPrice(totalStock)}</h2>
              <p className="mt-1 text-xs text-slate-400">Available units</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">Inventory Value</p>
                <span className="rounded-xl bg-blue-50 p-3 text-xl text-blue-600">₨</span>
              </div>
              <h2 className="mt-4 text-2xl font-bold">
                Rs. {formatPrice(inventoryValue)}
              </h2>
              <p className="mt-1 text-xs text-slate-400">Estimated stock value</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">Low Stock</p>
                <span className="rounded-xl bg-amber-50 p-3 text-xl text-amber-600">⚠</span>
              </div>
              <h2 className="mt-4 text-3xl font-bold">{lowStock}</h2>
              <p className="mt-1 text-xs text-slate-400">Products with 5 or fewer units</p>
            </div>

          </div>

          {/* PRODUCT TABLE */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  All Products
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredProducts.length} products found
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
                  ⌕
                </span>
                <input
                  type="text"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            {error && !modalOpen && (
              <div className="m-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                {error}
                <button onClick={() => { setError(""); fetchProducts(); }} className="ml-3 font-bold underline">
                  Retry
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {loading ? (
                    <tr>
                      <td colSpan="6" className="py-16 text-center text-slate-500">
                        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                        Loading products...
                      </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-16 text-center">
                        <div className="mb-3 text-4xl">📦</div>
                        <h3 className="font-semibold text-slate-800">
                          {search ? "No matching products" : "No products yet"}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {search
                            ? "Try searching with another name or category."
                            : "Start building your inventory by adding a product."}
                        </p>
                        {!search && (
                          <button
                            onClick={openAddModal}
                            className="mt-4 font-semibold text-indigo-600 hover:text-indigo-800"
                          >
                            + Add your first product
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((item) => (
                      <tr key={item._id} className="transition hover:bg-slate-50/80">

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-lg font-bold text-indigo-600">
                              {item.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800">
                                {item.name}
                              </p>
                              <p className="mt-1 max-w-48 truncate text-xs text-slate-400">
                                {item.description || "No description"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                            {item.category}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-semibold text-slate-800">
                          Rs. {formatPrice(item.price)}
                        </td>

                        <td className="px-6 py-4 font-medium text-slate-700">
                          {formatPrice(item.stock)}
                        </td>

                        <td className="px-6 py-4">
                          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${Number(item.stock) <= 0
                              ? "bg-red-50 text-red-600"
                              : Number(item.stock) <= 5
                                ? "bg-amber-50 text-amber-700"
                                : "bg-emerald-50 text-emerald-700"
                            }`}>
                            {Number(item.stock) <= 0
                              ? "Out of Stock"
                              : Number(item.stock) <= 5
                                ? "Low Stock"
                                : "In Stock"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(item)}
                              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => setDeleteTarget(item)}
                              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-red-500 transition hover:border-red-200 hover:bg-red-50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>

                      </tr>
                    ))
                  )}

                </tbody>
              </table>
            </div>

            <div className="flex flex-col justify-between gap-2 border-t border-slate-200 px-6 py-4 text-xs text-slate-500 sm:flex-row">
              <p>Showing {filteredProducts.length} of {products.length} products</p>
              <p className="font-medium">Product Management System</p>
            </div>
          </section>

        </div>
      </main>

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editId ? "Edit Product" : "Add New Product"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editId
                    ? "Update your product information below."
                    : "Enter the details to add a new product."}
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl p-2 text-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">

              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Premium Headphones"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Price (Rs.) <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="any"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="e.g. Electronics"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Available Stock
                </label>
                <input
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="Enter stock quantity"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Product Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Write something about your product..."
                  rows="3"
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Please wait..."
                    : editId
                      ? "Save Changes"
                      : "Add Product"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl text-red-600">
              ⚠
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Delete Product?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-800">
                {deleteTarget.name}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, Delete Product"}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* SUCCESS NOTIFICATION */}
      {notice && (
        <div className="fixed bottom-6 right-6 z-[70] flex max-w-sm items-center gap-3 rounded-xl bg-slate-900 px-5 py-4 text-sm font-medium text-white shadow-2xl">
          <span className="text-lg text-emerald-400">✓</span>
          {notice}
        </div>
      )}

    </div>
  );
}