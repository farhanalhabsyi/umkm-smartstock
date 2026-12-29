import { useCallback, useEffect, useRef, useState } from "react";
import Auth from "./Auth.jsx";
import { MobileNav, Sidebar, TopHeader } from "./components/Sidebar.jsx";
import DashboardPage from "./components/DashboardPage.jsx";
import ProductsPage from "./components/ProductsPage.jsx";
import CategoriesPage from "./components/CategoriesPage.jsx";
import SuppliersPage from "./components/SuppliersPage.jsx";
import StockHistoryPage from "./components/StockHistoryPage.jsx";
import ReportsPage from "./components/ReportsPage.jsx";
import SettingsPage from "./components/SettingsPage.jsx";
import BarcodeScannerModal from "./components/BarcodeScannerModal.jsx";
import { ConfirmModal, FloatingToast } from "./components/ui.jsx";
import {
  exportProductsCSV,
  exportProductsExcel,
  exportStockCSV,
  exportStockExcel,
} from "./utils/exportReports.js";
import { computeLocalNextProductCode } from "./utils/productCode.js";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const AUTH_STORAGE_KEY = "smartstock_auth";
const THEME_STORAGE_KEY = "smartstock_theme";

const initialForm = {
  kode: "",
  nama: "",
  satuan: "pcs",
  hargaBeli: "",
  hargaJual: "",
  stok: "0",
  stokMinimum: "5",
  tanggalKedaluwarsa: "",
  categoryId: "",
  supplierId: "",
};

const initialSupplierForm = {
  nama: "",
  telepon: "",
  alamat: "",
  catatan: "",
};

const initialStockForm = {
  productId: "",
  jenis: "MASUK",
  alasan: "RESTOCK",
  jumlah: "1",
  catatan: "",
};

function unwrapArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function loadSavedAuth() {
  for (const storage of [sessionStorage, localStorage]) {
    try {
      const saved = storage.getItem(AUTH_STORAGE_KEY);
      if (!saved) continue;

      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed.token === "string" && parsed.token) {
        return {
          ...parsed,
          rememberMe: storage === localStorage,
        };
      }
      storage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      storage.removeItem(AUTH_STORAGE_KEY);
    }
  }
  return null;
}

function saveAuthSession(session, rememberMe) {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_STORAGE_KEY);

  const target = rememberMe ? localStorage : sessionStorage;
  target.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

function clearAuthSession() {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

function App() {
  const [auth, setAuth] = useState(loadSavedAuth);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === "light"
        ? "light"
        : "dark";
    } catch {
      return "dark";
    }
  });
  const fetchSeqRef = useRef(0);
  const lastAutoCodeRef = useRef("");
  const codeRequestSeqRef = useRef(0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  function handleToggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  const [activePage, setActivePage] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedSupplierId, setSelectedSupplierId] = useState(null);
  const [archivedProducts, setArchivedProducts] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState(null);
  const [supplierForm, setSupplierForm] = useState(initialSupplierForm);
  const [supplierSaving, setSupplierSaving] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categorySaving, setCategorySaving] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState("");
  const [categoryUpdating, setCategoryUpdating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [stockMovements, setStockMovements] = useState([]);
  const [stockSaving, setStockSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [stockFilter, setStockFilter] = useState("SEMUA");
  const [stockForm, setStockForm] = useState(initialStockForm);
  const [stockSearch, setStockSearch] = useState("");
  const [stockTypeFilter, setStockTypeFilter] = useState("SEMUA");
  const [stockDateFrom, setStockDateFrom] = useState("");
  const [stockDateTo, setStockDateTo] = useState("");
  const [profileForm, setProfileForm] = useState({
    nama: "",
    namaUsaha: "",
    deskripsiUsaha: "",
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: "",
    message: "",
    confirmLabel: "Ya, Lanjutkan",
    tone: "danger",
    onConfirm: null,
  });
  const [scannerState, setScannerState] = useState({
    open: false,
    mode: null,
    title: "",
    subtitle: "",
  });

  function openScanner({ mode, title, subtitle }) {
    setScannerState({
      open: true,
      mode,
      title,
      subtitle,
    });
  }

  function closeScanner() {
    setScannerState((prev) => ({ ...prev, open: false, mode: null }));
  }

  function handleBarcodeDetected(rawCode) {
    const code = String(rawCode || "").trim();
    const mode = scannerState.mode;
    closeScanner();

    if (!code) return;

    setError("");
    setSuccess("");

    if (mode === "product-code") {
      setForm((prev) => ({ ...prev, kode: code }));
      setSuccess(`Barcode "${code}" berhasil diisikan ke Kode Produk.`);
      return;
    }

    const matchedProduct = products.find(
      (p) => String(p.kode || "").trim().toLowerCase() === code.toLowerCase()
    );

    if (mode === "product-search") {
      setSearchTerm(code);
      setActivePage("products");
      if (matchedProduct) {
        setSuccess(
          `Produk ditemukan: ${matchedProduct.kode} - ${matchedProduct.nama}`
        );
      } else {
        setError(`Produk dengan kode "${code}" belum terdaftar di katalog.`);
      }
      return;
    }

    if (mode === "stock-select") {
      if (matchedProduct) {
        setStockForm((prev) => ({
          ...prev,
          productId: String(matchedProduct.id),
        }));
        setSuccess(
          `Produk terpilih: ${matchedProduct.kode} - ${matchedProduct.nama} (Stok: ${matchedProduct.stok} ${matchedProduct.satuan})`
        );
      } else {
        openConfirm({
          title: "Produk Belum Terdaftar",
          message: `Barcode "${code}" belum ada di katalog produk Anda.\n\nIngin langsung mendaftarkannya sebagai produk baru?`,
          confirmLabel: "Tambah Produk Baru",
          tone: "warning",
          onConfirm: () => {
            closeConfirm();
            setEditingId(null);
            setForm({ ...initialForm, kode: code });
            setShowForm(true);
            setActivePage("products");
          },
        });
      }
    }
  }

  function openConfirm({ title, message, confirmLabel, tone = "danger", onConfirm }) {
    setConfirmState({
      open: true,
      title,
      message,
      confirmLabel,
      tone,
      onConfirm,
    });
  }

  function closeConfirm() {
    setConfirmState((prev) => ({ ...prev, open: false, onConfirm: null }));
  }

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(""), 4500);
    return () => clearTimeout(timer);
  }, [success]);

  const resetTenantState = useCallback(() => {
    fetchSeqRef.current += 1;
    setProducts([]);
    setCategories([]);
    setSuppliers([]);
    setArchivedProducts([]);
    setStockMovements([]);
    setSelectedCategoryId(null);
    setSelectedSupplierId(null);
    setShowSupplierForm(false);
    setEditingSupplierId(null);
    setSupplierForm(initialSupplierForm);
    setNewCategoryName("");
    setSearchTerm("");
    setStockFilter("SEMUA");
    setStockForm(initialStockForm);
    setStockSearch("");
    setStockTypeFilter("SEMUA");
    setStockDateFrom("");
    setStockDateTo("");
    setEditingCategoryId(null);
    setEditingCategoryName("");
    setProfileForm({ nama: "", namaUsaha: "", deskripsiUsaha: "" });
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setActivePage("dashboard");
    setShowArchived(false);
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
  }, []);

  const apiFetch = useCallback(
    async (url, options = {}) => {
      const headers = new Headers(options.headers || {});

      if (auth?.token) {
        headers.set("Authorization", `Bearer ${auth.token}`);
      }

      const response = await fetch(url, {
        cache: "no-store",
        ...options,
        headers,
      });

      if (response.status === 401) {
        clearAuthSession();
        resetTenantState();
        setAuth(null);
        setLoading(false);

        throw new Error(
          "Sesi login berakhir atau tidak valid. Silakan login kembali."
        );
      }

      return response;
    },
    [auth, resetTenantState]
  );

  function handleLogin(data, rememberMe = true) {
    if (!data?.token || !data?.user || !data?.business) {
      throw new Error("Data login dari server tidak lengkap.");
    }

    const session = {
      token: data.token,
      user: data.user,
      business: data.business,
      rememberMe: Boolean(rememberMe),
    };

    saveAuthSession(session, Boolean(rememberMe));
    resetTenantState();
    setLoading(true);
    setAuth(session);
  }

  function handleLogout() {
    clearAuthSession();
    resetTenantState();
    setAuth(null);
    setLoading(false);
  }

  const fetchData = useCallback(async () => {
    const requestId = ++fetchSeqRef.current;

    try {
      setLoading(true);
      setError("");

      const [productResponse, categoryResponse, supplierResponse, stockResponse] =
        await Promise.all([
          apiFetch(`${API_URL}/products`),
          apiFetch(`${API_URL}/categories`),
          apiFetch(`${API_URL}/suppliers`),
          apiFetch(`${API_URL}/stock`),
        ]);

      if (requestId !== fetchSeqRef.current) return;

      if (
        !productResponse.ok ||
        !categoryResponse.ok ||
        !supplierResponse.ok ||
        !stockResponse.ok
      ) {
        throw new Error("Gagal mengambil data dari server.");
      }

      const [productData, categoryData, supplierData, stockData] =
        await Promise.all([
          productResponse.json(),
          categoryResponse.json(),
          supplierResponse.json(),
          stockResponse.json(),
        ]);

      if (requestId !== fetchSeqRef.current) return;

      setProducts(unwrapArray(productData));
      setCategories(unwrapArray(categoryData));
      setSuppliers(unwrapArray(supplierData));
      setStockMovements(unwrapArray(stockData));

      apiFetch(`${API_URL}/auth/profile`)
        .then((res) => (res.ok ? res.json() : null))
        .then((profileJson) => {
          const profileData = profileJson?.data ?? profileJson;
          if (requestId !== fetchSeqRef.current || !profileData) return;
          setProfileForm({
            nama: profileData.user?.nama ?? "",
            namaUsaha: profileData.business?.nama ?? "",
            deskripsiUsaha: profileData.business?.deskripsi ?? "",
          });
        })
        .catch(() => {
          if (requestId !== fetchSeqRef.current) return;
          setProfileForm((prev) => ({
            nama: prev.nama || auth?.user?.nama || "",
            namaUsaha: prev.namaUsaha || auth?.business?.nama || "",
            deskripsiUsaha: prev.deskripsiUsaha || auth?.business?.deskripsi || "",
          }));
        });
    } catch (err) {
      if (requestId !== fetchSeqRef.current) return;

      if (err instanceof TypeError) {
        setError(
          "Tidak dapat terhubung ke server. Periksa koneksi internet atau status backend."
        );
      } else {
        setError(err?.message || "Gagal mengambil data dari server.");
      }
    } finally {
      if (requestId === fetchSeqRef.current) {
        setLoading(false);
      }
    }
  }, [apiFetch, auth?.business?.deskripsi, auth?.business?.nama, auth?.user?.nama]);

  useEffect(() => {
    if (!auth?.token) return;

    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) return fetchData();
    });

    return () => {
      cancelled = true;
    };
  }, [auth?.token, auth?.business?.id, fetchData]);

  async function fetchArchivedProducts() {
    try {
      const response = await apiFetch(`${API_URL}/products/archived`);
      if (!response.ok) throw new Error("Gagal mengambil produk arsip.");
      setArchivedProducts(unwrapArray(await response.json()));
    } catch (err) {
      console.error("Gagal mengambil produk arsip:", err);
      setError("Gagal mengambil daftar produk yang diarsipkan.");
    }
  }

  async function handleCreateCategory(event) {
    event.preventDefault();
    const nama = newCategoryName.trim();
    if (!nama) {
      setError("Nama kategori wajib diisi.");
      return;
    }

    try {
      setCategorySaving(true);
      setError("");
      setSuccess("");

      const response = await apiFetch(`${API_URL}/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Gagal menambahkan kategori.");
      }

      setNewCategoryName("");
      setSuccess(result.message || "Kategori berhasil ditambahkan.");
      await fetchData();
    } catch (err) {
      setError(err.message || "Gagal menambahkan kategori.");
    } finally {
      setCategorySaving(false);
    }
  }

  async function handleUpdateCategory(event, categoryId) {
    event.preventDefault();
    const nama = editingCategoryName.trim();
    if (!nama) {
      setError("Nama kategori wajib diisi.");
      return;
    }

    try {
      setCategoryUpdating(true);
      setError("");
      setSuccess("");

      const response = await apiFetch(`${API_URL}/categories/${categoryId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Gagal memperbarui kategori.");
      }

      setEditingCategoryId(null);
      setEditingCategoryName("");
      setSuccess(result.message || "Kategori berhasil diperbarui.");
      await fetchData();
    } catch (err) {
      setError(err.message || "Gagal memperbarui kategori.");
    } finally {
      setCategoryUpdating(false);
    }
  }

  function handleDeleteCategory(category) {
    openConfirm({
      title: "Hapus Kategori",
      message: `Yakin ingin menghapus kategori "${category.nama}"?`,
      confirmLabel: "Ya, Hapus",
      tone: "danger",
      onConfirm: async () => {
        closeConfirm();
        try {
          setError("");
          setSuccess("");

          const response = await apiFetch(
            `${API_URL}/categories/${category.id}`,
            { method: "DELETE" }
          );
          const result = await response.json();
          if (!response.ok) {
            throw new Error(result.message || "Gagal menghapus kategori.");
          }

          if (Number(selectedCategoryId) === Number(category.id)) {
            setSelectedCategoryId(null);
          }
          if (Number(editingCategoryId) === Number(category.id)) {
            setEditingCategoryId(null);
            setEditingCategoryName("");
          }

          setSuccess(result.message || "Kategori berhasil dihapus.");
          await fetchData();
        } catch (err) {
          setError(err.message || "Gagal menghapus kategori.");
        }
      },
    });
  }

  function handleEditSupplier(supplier) {
    setEditingSupplierId(supplier.id);
    setSupplierForm({
      nama: supplier.nama ?? "",
      telepon: supplier.telepon ?? "",
      alamat: supplier.alamat ?? "",
      catatan: supplier.catatan ?? "",
    });
    setError("");
    setSuccess("");
    setShowSupplierForm(true);
  }

  async function handleSubmitSupplier(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      nama: supplierForm.nama.trim(),
      telepon: supplierForm.telepon.trim(),
      alamat: supplierForm.alamat.trim(),
      catatan: supplierForm.catatan.trim(),
    };

    if (!payload.nama) {
      setError("Nama supplier wajib diisi.");
      return;
    }

    try {
      setSupplierSaving(true);
      const wasEditing = editingSupplierId !== null;
      const response = await apiFetch(
        wasEditing
          ? `${API_URL}/suppliers/${editingSupplierId}`
          : `${API_URL}/suppliers`,
        {
          method: wasEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Gagal menyimpan supplier.");
      }

      setSupplierForm(initialSupplierForm);
      setEditingSupplierId(null);
      setShowSupplierForm(false);
      setSuccess(
        result.message ||
          (wasEditing
            ? "Supplier berhasil diperbarui."
            : "Supplier berhasil ditambahkan.")
      );
      await fetchData();
    } catch (err) {
      setError(err.message || "Gagal menyimpan supplier.");
    } finally {
      setSupplierSaving(false);
    }
  }

  function handleDeleteSupplier(supplier) {
    const linkedCount = Number(supplier.totalProduk ?? supplier._count?.products ?? 0);
    const extraWarning =
      linkedCount > 0
        ? `\n\nSupplier ini terhubung ke ${linkedCount} produk. Relasi supplier pada produk tersebut akan dikosongkan dan data produk tetap aman.`
        : "";

    openConfirm({
      title: "Hapus Supplier",
      message: `Yakin ingin menghapus supplier "${supplier.nama}"?${extraWarning}`,
      confirmLabel: "Ya, Hapus",
      tone: "danger",
      onConfirm: async () => {
        closeConfirm();
        try {
          setError("");
          setSuccess("");

          const response = await apiFetch(
            `${API_URL}/suppliers/${supplier.id}`,
            { method: "DELETE" }
          );
          const result = await response.json();
          if (!response.ok) {
            throw new Error(result.message || "Gagal menghapus supplier.");
          }

          if (Number(selectedSupplierId) === Number(supplier.id)) {
            setSelectedSupplierId(null);
          }
          if (Number(editingSupplierId) === Number(supplier.id)) {
            setEditingSupplierId(null);
            setSupplierForm(initialSupplierForm);
            setShowSupplierForm(false);
          }

          setSuccess(result.message || "Supplier berhasil dihapus.");
          await fetchData();
        } catch (err) {
          setError(err.message || "Gagal menghapus supplier.");
        }
      },
    });
  }

  async function handleUpdateProfile(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      nama: profileForm.nama.trim(),
      namaUsaha: profileForm.namaUsaha.trim(),
      deskripsiUsaha: profileForm.deskripsiUsaha.trim(),
    };

    if (!payload.nama || !payload.namaUsaha) {
      setError("Nama pengguna dan nama usaha wajib diisi.");
      return;
    }

    try {
      setProfileSaving(true);
      const response = await apiFetch(`${API_URL}/auth/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Gagal memperbarui profil.");
      }

      const updatedSession = {
        ...auth,
        user: result.user,
        business: result.business,
      };
      saveAuthSession(updatedSession, Boolean(auth?.rememberMe));
      setAuth(updatedSession);
      setProfileForm({
        nama: result.user?.nama ?? "",
        namaUsaha: result.business?.nama ?? "",
        deskripsiUsaha: result.business?.deskripsi ?? "",
      });
      setSuccess(result.message || "Profil akun dan usaha berhasil diperbarui.");
    } catch (err) {
      setError(err.message || "Gagal memperbarui profil.");
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleChangePassword(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setError("Password saat ini dan password baru wajib diisi.");
      return;
    }
    if (
      passwordForm.newPassword.length < 8 ||
      passwordForm.newPassword.length > 128
    ) {
      setError("Password baru harus terdiri dari 8 sampai 128 karakter.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("Konfirmasi password baru tidak cocok.");
      return;
    }

    try {
      setPasswordSaving(true);
      const response = await apiFetch(`${API_URL}/auth/change-password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Gagal mengubah password.");
      }

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setSuccess(result.message || "Password berhasil diubah.");
    } catch (err) {
      setError(err.message || "Gagal mengubah password.");
    } finally {
      setPasswordSaving(false);
    }
  }

  async function handleStockSubmit(event) {
    event.preventDefault();
    setStockSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(`${API_URL}/stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...stockForm,
          productId: Number(stockForm.productId),
          jumlah: Number(stockForm.jumlah),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Gagal menyimpan pergerakan stok.");
      }

      setSuccess(result.message || "Pergerakan stok berhasil disimpan.");
      setStockForm(initialStockForm);
      await fetchData();
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat menyimpan stok.");
    } finally {
      setStockSaving(false);
    }
  }

  function handleEditProduct(product) {
    setEditingId(product.id);
    lastAutoCodeRef.current = "";
    setForm({
      kode: product.kode ?? "",
      nama: product.nama ?? "",
      satuan: product.satuan ?? "pcs",
      hargaBeli: String(product.hargaBeli ?? ""),
      hargaJual: String(product.hargaJual ?? ""),
      stok: String(product.stok ?? 0),
      stokMinimum: String(product.stokMinimum ?? 5),
      tanggalKedaluwarsa: product.tanggalKedaluwarsa
        ? String(product.tanggalKedaluwarsa).slice(0, 10)
        : "",
      categoryId: String(product.categoryId ?? ""),
      supplierId:
        product.supplierId != null ? String(product.supplierId) : "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  async function fetchNextProductCode(categoryIdValue = "") {
    const matchedCategory = categoryIdValue
      ? categories.find((c) => Number(c.id) === Number(categoryIdValue))
      : null;

    try {
      const query = categoryIdValue
        ? `?categoryId=${encodeURIComponent(categoryIdValue)}`
        : "";
      const response = await apiFetch(`${API_URL}/products/next-code${query}`);
      if (response.ok) {
        const json = await response.json();
        const kode = json?.data?.kode ?? json?.kode;
        if (typeof kode === "string" && kode.trim()) {
          return kode.trim();
        }
      }
    } catch {
      // fallback ke perhitungan lokal
    }
    return computeLocalNextProductCode(products, matchedCategory?.nama || "");
  }

  async function applyAutoCodeForCategory(categoryIdValue = "", force = false) {
    const reqId = ++codeRequestSeqRef.current;
    const matchedCategory = categoryIdValue
      ? categories.find((c) => Number(c.id) === Number(categoryIdValue))
      : null;
    const optimisticCode = computeLocalNextProductCode(
      products,
      matchedCategory?.nama || ""
    );

    setForm((prev) => {
      const shouldReplace =
        force ||
        prev.kode === "" ||
        prev.kode === lastAutoCodeRef.current;
      if (!shouldReplace) return prev;
      lastAutoCodeRef.current = optimisticCode;
      return { ...prev, kode: optimisticCode };
    });

    const serverCode = await fetchNextProductCode(categoryIdValue);
    if (reqId !== codeRequestSeqRef.current) return;

    setForm((prev) => {
      const shouldReplace =
        force ||
        prev.kode === optimisticCode ||
        prev.kode === lastAutoCodeRef.current ||
        prev.kode === "";
      if (!shouldReplace) return prev;
      lastAutoCodeRef.current = serverCode;
      return { ...prev, kode: serverCode };
    });
  }

  async function openNewProductForm() {
    setError("");
    setSuccess("");
    setEditingId(null);
    lastAutoCodeRef.current = "";
    setForm({ ...initialForm });
    setShowForm(true);
    await applyAutoCodeForCategory("", true);
  }

  async function handleAutoGenerateCode() {
    await applyAutoCodeForCategory(form.categoryId, true);
  }

  async function handleSubmitProduct(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (Number(form.hargaBeli) < 0 || Number(form.hargaJual) < 0) {
      setError("Harga tidak boleh bernilai negatif.");
      return;
    }

    if (
      !Number.isInteger(Number(form.stok)) ||
      !Number.isInteger(Number(form.stokMinimum)) ||
      Number(form.stok) < 0 ||
      Number(form.stokMinimum) < 0
    ) {
      setError("Stok dan stok minimum harus berupa bilangan bulat nonnegatif.");
      return;
    }

    try {
      setSaving(true);
      const wasEditing = editingId !== null;
      const response = await apiFetch(
        wasEditing
          ? `${API_URL}/products/${editingId}`
          : `${API_URL}/products`,
        {
          method: wasEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            kode: form.kode.trim(),
            nama: form.nama.trim(),
            satuan: form.satuan.trim() || "pcs",
            hargaBeli: Number(form.hargaBeli),
            hargaJual: Number(form.hargaJual),
            stok: Number(form.stok),
            stokMinimum: Number(form.stokMinimum),
            tanggalKedaluwarsa: form.tanggalKedaluwarsa
              ? form.tanggalKedaluwarsa
              : null,
            categoryId: Number(form.categoryId),
            supplierId: form.supplierId ? Number(form.supplierId) : null,
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Gagal menyimpan produk.");
      }

      setSuccess(
        wasEditing
          ? "Produk berhasil diperbarui."
          : "Produk berhasil ditambahkan."
      );
      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);
      await fetchData();
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat menyimpan produk.");
    } finally {
      setSaving(false);
    }
  }

  function handleDeleteProduct(product) {
    openConfirm({
      title: "Arsipkan Produk",
      message: `Produk "${product.nama}" akan dipindahkan ke arsip dan masih dapat dipulihkan kapan saja.`,
      confirmLabel: "Arsipkan",
      tone: "warning",
      onConfirm: async () => {
        closeConfirm();
        setError("");
        setSuccess("");

        try {
          const response = await apiFetch(`${API_URL}/products/${product.id}`, {
            method: "DELETE",
          });
          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.message || "Gagal mengarsipkan produk.");
          }

          setSuccess("Produk berhasil diarsipkan.");
          await fetchData();
        } catch (err) {
          setError(err.message || "Terjadi kesalahan saat mengarsipkan produk.");
        }
      },
    });
  }

  async function handleRestoreProduct(id) {
    try {
      setError("");
      setSuccess("");
      const response = await apiFetch(`${API_URL}/products/${id}/restore`, {
        method: "PATCH",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Gagal memulihkan produk.");
      }
      setSuccess(result.message);
      await fetchData();
      await fetchArchivedProducts();
    } catch (err) {
      setError(err.message || "Gagal memulihkan produk.");
    }
  }

  function handlePermanentDeleteProduct(product) {
    openConfirm({
      title: "Hapus Produk Permanen",
      message: `Apakah Anda yakin ingin menghapus permanen produk ${product.kode} - ${product.nama}?\n\nSeluruh riwayat pergerakan stok produk ini juga akan ikut terhapus dan tidak dapat dikembalikan.`,
      confirmLabel: "Hapus Permanen",
      tone: "danger",
      onConfirm: async () => {
        closeConfirm();
        try {
          setError("");
          setSuccess("");
          const response = await apiFetch(
            `${API_URL}/products/${product.id}/permanent`,
            { method: "DELETE" }
          );
          const result = await response.json();
          if (!response.ok) {
            throw new Error(
              result.message || "Gagal menghapus produk permanen."
            );
          }
          setSuccess(result.message);
          await fetchData();
          await fetchArchivedProducts();
        } catch (err) {
          setError(err.message || "Gagal menghapus produk permanen.");
        }
      },
    });
  }

  async function fetchAllProductsForExport() {
    const response = await apiFetch(`${API_URL}/products/archived`);
    if (!response.ok) {
      throw new Error("Gagal mengambil data produk arsip.");
    }
    const archivedData = unwrapArray(await response.json());
    return [
      ...products.map((product) => ({ ...product, statusProduk: "Aktif" })),
      ...archivedData.map((product) => ({
        ...product,
        statusProduk: "Diarsipkan",
      })),
    ];
  }

  async function handleExportCSV() {
    try {
      setError("");
      setSuccess("");
      const allProducts = await fetchAllProductsForExport();
      if (allProducts.length === 0) {
        setError("Belum ada produk untuk diekspor.");
        return;
      }
      exportProductsCSV(allProducts);
      setSuccess(
        `Berhasil mengekspor ${allProducts.length} produk, termasuk produk arsip.`
      );
    } catch (err) {
      console.error("Gagal mengekspor CSV:", err);
      setError(err.message || "Gagal mengekspor laporan stok.");
    }
  }

  async function handleExportExcel() {
    try {
      setError("");
      setSuccess("");
      const allProducts = await fetchAllProductsForExport();
      if (allProducts.length === 0) {
        setError("Belum ada produk untuk diekspor.");
        return;
      }
      await exportProductsExcel(allProducts, auth?.business?.nama);
      setSuccess(`Berhasil mengekspor ${allProducts.length} produk ke Excel.`);
    } catch (err) {
      console.error("Gagal mengekspor Excel:", err);
      setError(err.message || "Gagal mengekspor laporan Excel.");
    }
  }

  function handleExportStockCSV(movements) {
    try {
      setError("");
      setSuccess("");
      if (movements.length === 0) {
        setError("Belum ada riwayat pergerakan stok untuk diekspor.");
        return;
      }
      exportStockCSV(movements);
      setSuccess(
        `Berhasil mengekspor ${movements.length} riwayat stok ke CSV.`
      );
    } catch (err) {
      console.error("Gagal mengekspor CSV riwayat stok:", err);
      setError(err.message || "Gagal mengekspor riwayat stok ke CSV.");
    }
  }

  async function handleExportStockExcel(movements) {
    try {
      setError("");
      setSuccess("");
      if (movements.length === 0) {
        setError("Belum ada riwayat pergerakan stok untuk diekspor.");
        return;
      }
      await exportStockExcel(movements, auth?.business?.nama);
      setSuccess(
        `Berhasil mengekspor ${movements.length} riwayat stok ke Excel.`
      );
    } catch (err) {
      console.error("Gagal mengekspor Excel riwayat stok:", err);
      setError(err.message || "Gagal mengekspor riwayat stok ke Excel.");
    }
  }

  if (!auth?.token) {
    return <Auth onLogin={handleLogin} />;
  }

  const lowStockCount = products.filter(
    (product) => Number(product.stok) <= Number(product.stokMinimum)
  ).length;

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        auth={auth}
        lowStockCount={lowStockCount}
      />

      <main className="min-h-screen md:ml-64">
        <TopHeader
          activePage={activePage}
          auth={auth}
          loading={loading}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onRefresh={fetchData}
          onLogout={handleLogout}
        />

        <MobileNav
          activePage={activePage}
          onSelectPage={setActivePage}
          lowStockCount={lowStockCount}
        />

        <div className="space-y-6 p-5 sm:p-8">
          {activePage === "dashboard" && (
            <DashboardPage
              businessName={auth?.business?.nama}
              products={products}
              categories={categories}
              stockMovements={stockMovements}
              loading={loading}
              onQuickAddProduct={() => {
                setActivePage("products");
                openNewProductForm();
              }}
              onQuickRecordStock={() => {
                setError("");
                setSuccess("");
                setActivePage("stock");
              }}
              onQuickExportExcel={handleExportExcel}
              onQuickRestock={(product) => {
                setError("");
                setSuccess("");
                const suggestedQty = Math.max(
                  1,
                  Number(product.stokMinimum) - Number(product.stok) + 1
                );
                setStockForm({
                  productId: String(product.id),
                  jenis: "MASUK",
                  alasan: "RESTOCK",
                  jumlah: String(suggestedQty),
                  catatan: "Restock stok menipis",
                });
                setActivePage("stock");
              }}
              onQuickRecordExpired={(product) => {
                setError("");
                setSuccess("");
                setStockForm({
                  productId: String(product.id),
                  jenis: "KELUAR",
                  alasan: "RUSAK",
                  jumlah: String(Math.max(1, Number(product.stok) || 1)),
                  catatan: "Penghapusan stok kedaluwarsa",
                });
                setActivePage("stock");
              }}
              onViewExpiringProducts={() => {
                setStockFilter("EXPIRING");
                setActivePage("products");
              }}
              onSelectCategory={(categoryId) => {
                setSelectedCategoryId(categoryId);
                setActivePage("products");
              }}
              onViewAllStockHistory={() => setActivePage("stock")}
            />
          )}

          {activePage === "products" && (
            <ProductsPage
              products={products}
              categories={categories}
              suppliers={suppliers}
              archivedProducts={archivedProducts}
              loading={loading}
              saving={saving}
              showArchived={showArchived}
              showForm={showForm}
              editingId={editingId}
              form={form}
              searchTerm={searchTerm}
              stockFilter={stockFilter}
              selectedCategoryId={selectedCategoryId}
              selectedSupplierId={selectedSupplierId}
              onSearchChange={setSearchTerm}
              onStockFilterChange={setStockFilter}
              onSelectCategoryFilter={setSelectedCategoryId}
              onClearCategoryFilter={() => setSelectedCategoryId(null)}
              onSelectSupplierFilter={setSelectedSupplierId}
              onClearSupplierFilter={() => setSelectedSupplierId(null)}
              onQuickRestock={(product) => {
                setError("");
                setSuccess("");
                setStockForm({
                  productId: String(product.id),
                  jenis: "MASUK",
                  alasan: "RESTOCK",
                  jumlah: "1",
                  catatan: "",
                });
                setActivePage("stock");
              }}
              onToggleArchived={async () => {
                setError("");
                setSuccess("");
                if (!showArchived) await fetchArchivedProducts();
                setShowArchived((prev) => !prev);
              }}
              onToggleForm={() => {
                if (showForm) {
                  setError("");
                  setSuccess("");
                  setEditingId(null);
                  setForm(initialForm);
                  setShowForm(false);
                } else {
                  openNewProductForm();
                }
              }}
              onAutoGenerateCode={handleAutoGenerateCode}
              onOpenScanForCode={() =>
                openScanner({
                  mode: "product-code",
                  title: "Scan Barcode Kode Produk",
                  subtitle:
                    "Pindai barcode pada kemasan untuk mengisi kolom Kode Produk secara otomatis.",
                })
              }
              onOpenScanForSearch={() =>
                openScanner({
                  mode: "product-search",
                  title: "Scan Barcode Cari Produk",
                  subtitle:
                    "Pindai barcode barang untuk langsung menemukannya di katalog produk.",
                })
              }
              onFormChange={(event) => {
                const { name, value } = event.target;
                setForm((prev) => ({ ...prev, [name]: value }));
                if (name === "categoryId" && editingId === null) {
                  applyAutoCodeForCategory(value, false);
                }
              }}
              onFormSubmit={handleSubmitProduct}
              onFormCancel={() => {
                setShowForm(false);
                setEditingId(null);
                setForm(initialForm);
                setError("");
              }}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
              onRestore={handleRestoreProduct}
              onPermanentDelete={handlePermanentDeleteProduct}
              onExportCSV={handleExportCSV}
              onExportExcel={handleExportExcel}
            />
          )}

          {activePage === "categories" && (
            <CategoriesPage
              categories={categories}
              products={products}
              newCategoryName={newCategoryName}
              categorySaving={categorySaving}
              editingCategoryId={editingCategoryId}
              editingCategoryName={editingCategoryName}
              categoryUpdating={categoryUpdating}
              onNewCategoryNameChange={setNewCategoryName}
              onCreateCategory={handleCreateCategory}
              onStartEditCategory={(category) => {
                setError("");
                setSuccess("");
                setEditingCategoryId(category.id);
                setEditingCategoryName(category.nama);
              }}
              onEditCategoryNameChange={setEditingCategoryName}
              onUpdateCategory={handleUpdateCategory}
              onCancelEditCategory={() => {
                setEditingCategoryId(null);
                setEditingCategoryName("");
              }}
              onDeleteCategory={handleDeleteCategory}
              onSelectCategory={(categoryId) => {
                setSelectedCategoryId(categoryId);
                setActivePage("products");
              }}
            />
          )}

          {activePage === "suppliers" && (
            <SuppliersPage
              businessName={auth?.business?.nama}
              suppliers={suppliers}
              products={products}
              loading={loading}
              showForm={showSupplierForm}
              editingId={editingSupplierId}
              form={supplierForm}
              saving={supplierSaving}
              onToggleForm={() => {
                setError("");
                setSuccess("");
                if (showSupplierForm) {
                  setEditingSupplierId(null);
                  setSupplierForm(initialSupplierForm);
                  setShowSupplierForm(false);
                } else {
                  setEditingSupplierId(null);
                  setSupplierForm(initialSupplierForm);
                  setShowSupplierForm(true);
                }
              }}
              onFormChange={(event) => {
                const { name, value } = event.target;
                setSupplierForm((prev) => ({ ...prev, [name]: value }));
              }}
              onFormSubmit={handleSubmitSupplier}
              onFormCancel={() => {
                setShowSupplierForm(false);
                setEditingSupplierId(null);
                setSupplierForm(initialSupplierForm);
                setError("");
              }}
              onEdit={handleEditSupplier}
              onDelete={handleDeleteSupplier}
              onSelectSupplierProducts={(supplierId) => {
                setSelectedSupplierId(supplierId);
                setActivePage("products");
              }}
            />
          )}

          {activePage === "stock" && (
            <StockHistoryPage
              businessName={auth?.business?.nama}
              products={products}
              stockMovements={stockMovements}
              loading={loading}
              stockSaving={stockSaving}
              stockForm={stockForm}
              stockSearch={stockSearch}
              stockTypeFilter={stockTypeFilter}
              stockDateFrom={stockDateFrom}
              stockDateTo={stockDateTo}
              onStockChange={(event) => {
                const { name, value } = event.target;
                setStockForm((prev) => {
                  if (name === "jenis") {
                    return {
                      ...prev,
                      jenis: value,
                      alasan: value === "KELUAR" ? "PENJUALAN" : "RESTOCK",
                    };
                  }
                  return { ...prev, [name]: value };
                });
              }}
              onStockSubmit={handleStockSubmit}
              onOpenScanForStock={() =>
                openScanner({
                  mode: "stock-select",
                  title: "Scan Barcode Catat Stok",
                  subtitle:
                    "Pindai barcode produk untuk langsung memilihnya pada formulir stok masuk/keluar.",
                })
              }
              onStockSearchChange={setStockSearch}
              onStockTypeFilterChange={setStockTypeFilter}
              onStockDateFromChange={setStockDateFrom}
              onStockDateToChange={setStockDateTo}
              onResetStockFilters={() => {
                setStockSearch("");
                setStockTypeFilter("SEMUA");
                setStockDateFrom("");
                setStockDateTo("");
              }}
              onExportStockCSV={handleExportStockCSV}
              onExportStockExcel={handleExportStockExcel}
            />
          )}

          {activePage === "reports" && (
            <ReportsPage
              businessName={auth?.business?.nama}
              products={products}
              categories={categories}
              suppliers={suppliers}
              stockMovements={stockMovements}
              loading={loading}
              onExportProductsExcel={handleExportExcel}
              onExportStockExcel={handleExportStockExcel}
              onQuickRestock={(item) => {
                setError("");
                setSuccess("");
                setStockForm({
                  productId: String(item.id),
                  jenis: "MASUK",
                  alasan: "RESTOCK",
                  jumlah: String(item.suggestedQty || 1),
                  catatan: "Restock dari daftar belanja",
                });
                setActivePage("stock");
              }}
            />
          )}

          {activePage === "settings" && (
            <SettingsPage
              email={auth?.user?.email}
              userName={auth?.user?.nama}
              businessName={auth?.business?.nama}
              rememberMe={Boolean(auth?.rememberMe)}
              profileForm={profileForm}
              profileSaving={profileSaving}
              passwordForm={passwordForm}
              passwordSaving={passwordSaving}
              onProfileChange={setProfileForm}
              onProfileSubmit={handleUpdateProfile}
              onPasswordChange={setPasswordForm}
              onPasswordSubmit={handleChangePassword}
            />
          )}
        </div>
      </main>

      <FloatingToast
        error={error}
        success={success}
        onCloseError={() => setError("")}
        onCloseSuccess={() => setSuccess("")}
      />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        tone={confirmState.tone}
        onConfirm={confirmState.onConfirm}
        onCancel={closeConfirm}
      />

      <BarcodeScannerModal
        open={scannerState.open}
        title={scannerState.title}
        subtitle={scannerState.subtitle}
        onDetected={handleBarcodeDetected}
        onClose={closeScanner}
      />
    </div>
  );
}

export default App;
