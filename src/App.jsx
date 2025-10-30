import React, { useEffect, useMemo, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  Toast,
  ToastContainer,
} from "react-bootstrap";

const STORAGE_KEY = "pos_products_v1";

export default function App() {
  const initialProducts = useMemo(
    () => [
      {
        id: 1,
        name: "Makanan",
        description: "Produk makanan siap saji",
        price: 10000,
        category: "Makanan",
        releaseDate: "2024-01-01",
        stock: 10,
        active: true,
      },
      {
        id: 2,
        name: "Minuman",
        description: "Aneka minuman dingin & hangat",
        price: 8000,
        category: "Minuman",
        releaseDate: "2024-02-01",
        stock: 20,
        active: true,
      },
    ],
    []
  );

  const [products, setProducts] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : initialProducts;
    } catch {
      return initialProducts;
    }
  });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [releaseDate, setReleaseDate] = useState("");
  const [stock, setStock] = useState(0);
  const [active, setActive] = useState(true);

  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVariant, setToastVariant] = useState("success"); // 'success' | 'danger'

  // persist to localStorage whenever products change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setPrice("");
    setCategory("");
    setReleaseDate("");
    setStock(0);
    setActive(true);
    setErrors({});
    setEditingId(null);
  };

  const showToastMsg = (message, variant = "success") => {
    setToastMessage(message);
    setToastVariant(variant);
    setShowToast(true);
  };

  const validate = () => {
    const newErrors = {};
    const trimmedName = (name || "").trim();
    const trimmedDescription = (description || "").trim();

    // Nama: required, max 100, min 1 (or maybe >=3)
    if (!trimmedName) newErrors.name = "Nama Produk wajib diisi.";
    else if (trimmedName.length < 3)
      newErrors.name = "Nama minimal 3 karakter.";
    else if (trimmedName.length > 100)
      newErrors.name = "Nama maksimal 100 karakter.";
    else {
      const duplicate = products.some(
        (p) =>
          p.name.toLowerCase() === trimmedName.toLowerCase() &&
          p.id !== editingId
      );
      if (duplicate) newErrors.name = "Nama produk sudah ada.";
    }

    // Deskripsi: optional but if provided must be >=20 (per tugas)
    if (trimmedDescription && trimmedDescription.length < 20)
      newErrors.description = "Deskripsi minimal 20 karakter.";
    if (trimmedDescription.length > 500)
      newErrors.description = "Deskripsi terlalu panjang (maks 500).";

    // Harga: required, numeric, >=0
    const numPrice = Number(price);
    if (price === "" || Number.isNaN(numPrice))
      newErrors.price = "Harga wajib diisi dan harus angka.";
    else if (numPrice < 0) newErrors.price = "Harga tidak boleh negatif.";

    // Kategori: required
    if (!category) newErrors.category = "Kategori wajib dipilih.";

    // Tanggal rilis: required, valid date, not future
    if (!releaseDate) newErrors.releaseDate = "Tanggal rilis wajib diisi.";
    else {
      const d = new Date(releaseDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (isNaN(d.getTime()))
        newErrors.releaseDate = "Format tanggal tidak valid.";
      else if (d > today)
        newErrors.releaseDate = "Tanggal rilis tidak boleh di masa depan.";
    }

    // Stok: numeric, >=0
    const numStock = Number(stock);
    if (stock === "" || Number.isNaN(numStock))
      newErrors.stock = "Stok wajib angka.";
    else if (numStock < 0) newErrors.stock = "Stok tidak boleh negatif.";

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) {
      showToastMsg("Periksa kembali input Anda.", "danger");
      return;
    }

    if (editingId === null) {
      const newProduct = {
        id: Date.now(),
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        category,
        releaseDate,
        stock: Number(stock),
        active: Boolean(active),
      };
      setProducts((prev) => [newProduct, ...prev]);
      resetForm();
      showToastMsg("Produk berhasil ditambahkan.", "success");
    } else {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? {
                ...p,
                name: name.trim(),
                description: description.trim(),
                price: Number(price),
                category,
                releaseDate,
                stock: Number(stock),
                active: Boolean(active),
              }
            : p
        )
      );
      resetForm();
      showToastMsg("Produk berhasil diperbarui.", "success");
    }
  };

  const handleEdit = (prod) => {
    setEditingId(prod.id);
    setName(prod.name);
    setDescription(prod.description || "");
    setPrice(prod.price ?? "");
    setCategory(prod.category || "");
    setReleaseDate(prod.releaseDate || "");
    setStock(prod.stock ?? 0);
    setActive(Boolean(prod.active));
    setErrors({});
  };

  const handleDelete = (id) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const ok = window.confirm(`Hapus Produk "${target.name}"?`);
    if (!ok) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (editingId === id) resetForm();
    showToastMsg("Produk berhasil dihapus.", "success");
  };

  const categoriesList = [
    "Elektronik",
    "Pakaian",
    "Makanan",
    "Minuman",
    "Lainnya",
  ];

  return (
    <Container className="py-4">
      <Row>
        <Col lg={5}>
          <Card className="mb-4">
            <Card.Header as="h5">
              {editingId ? "Edit Produk" : "Tambah Produk"}
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit} noValidate>
                <Form.Group className="mb-3" controlId="productName">
                  <Form.Label>Nama Produk</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Contoh: Sembako"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name)
                        setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    isInvalid={!!errors.name}
                    maxLength={100}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.name}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="productDescription">
                  <Form.Label>Deskripsi</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Tulis deskripsi Produk (min 20 karakter)"
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      if (errors.description)
                        setErrors((prev) => ({
                          ...prev,
                          description: undefined,
                        }));
                    }}
                    isInvalid={!!errors.description}
                    maxLength={500}
                  />
                  <div className="d-flex justify-content-between">
                    <Form.Text muted>Deskripsi singkat produk.</Form.Text>
                    <Form.Text muted>
                      {(description || "").length}/500
                    </Form.Text>
                  </div>
                  <Form.Control.Feedback type="invalid">
                    {errors.description}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="productPrice">
                  <Form.Label>Harga (Rp)</Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="Harga produk"
                    value={price}
                    onChange={(e) => {
                      setPrice(e.target.value);
                      if (errors.price)
                        setErrors((prev) => ({ ...prev, price: undefined }));
                    }}
                    isInvalid={!!errors.price}
                    min={0}
                    step="1"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.price}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="productCategory">
                  <Form.Label>Kategori</Form.Label>
                  <Form.Select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      if (errors.category)
                        setErrors((prev) => ({ ...prev, category: undefined }));
                    }}
                    isInvalid={!!errors.category}
                  >
                    <option value="">-- Pilih Kategori --</option>
                    {categoriesList.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.category}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="productReleaseDate">
                  <Form.Label>Tanggal Rilis</Form.Label>
                  <Form.Control
                    type="date"
                    value={releaseDate}
                    onChange={(e) => {
                      setReleaseDate(e.target.value);
                      if (errors.releaseDate)
                        setErrors((prev) => ({
                          ...prev,
                          releaseDate: undefined,
                        }));
                    }}
                    isInvalid={!!errors.releaseDate}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.releaseDate}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="productStock">
                  <Form.Label>Stok</Form.Label>
                  <Form.Control
                    type="number"
                    value={stock}
                    onChange={(e) => {
                      setStock(e.target.value);
                      if (errors.stock)
                        setErrors((prev) => ({ ...prev, stock: undefined }));
                    }}
                    isInvalid={!!errors.stock}
                    min={0}
                    step="1"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.stock}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="productActive">
                  <Form.Check
                    type="switch"
                    label="Produk Aktif"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                  />
                </Form.Group>

                <div className="d-flex gap-2">
                  <Button
                    type="submit"
                    variant={editingId ? "primary" : "success"}
                  >
                    {editingId ? "Simpan Perubahan" : "Tambah Produk"}
                  </Button>
                  {editingId && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={resetForm}
                    >
                      Batal
                    </Button>
                  )}
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={7}>
          <Card>
            <Card.Header as="h5">Daftar Produk</Card.Header>
            <Card.Body className="p-0">
              <Table striped bordered hover responsive className="mb-0">
                <thead>
                  <tr>
                    <th style={{ width: 60 }} className="text-center">
                      #
                    </th>
                    <th>Nama</th>
                    <th>Harga</th>
                    <th>Kategori</th>
                    <th style={{ width: 180 }} className="text-center">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-muted">
                        Belum ada data Produk.
                      </td>
                    </tr>
                  ) : (
                    products.map((p, idx) => (
                      <tr key={p.id}>
                        <td className="text-center">{idx + 1}</td>
                        <td>{p.name}</td>
                        <td>Rp {p.price?.toLocaleString?.() ?? p.price}</td>
                        <td>{p.category}</td>
                        <td className="text-center">
                          <div className="d-flex justify-content-center gap-2">
                            <Button
                              size="sm"
                              variant="warning"
                              onClick={() => handleEdit(p)}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDelete(p.id)}
                            >
                              Hapus
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <ToastContainer position="top-end" className="p-3">
        <Toast
          onClose={() => setShowToast(false)}
          show={showToast}
          delay={3000}
          autohide
          bg={toastVariant}
        >
          <Toast.Header closeButton>
            <strong className="me-auto">Notifikasi</strong>
            <small>Baru saja</small>
          </Toast.Header>
          <Toast.Body className={toastVariant === "danger" ? "text-white" : ""}>
            {toastMessage}
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </Container>
  );
}
