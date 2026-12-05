
import { useEffect, useState } from 'react'
import './App.css'
import { api, type ApiCategory } from './api'

const TEST_CASHIER_ID = 'cmxanrmb300005xrb5j7neit1'

type Page = 'Sell' | 'Inventory' | 'Sales' | 'Insights'

type Product = {
  id: string
  name: string
  category: string
  categoryId: string
  sku: string
  costPrice: number
  minStockLevel: number
  price: number
  stock: number
  emoji: string
  description: string
}

type CartItem = {
  productId: string
  quantity: number
}

type Sale = {
  id: string
  receiptNumber?: string
  amount: number
  method: string
  items: number
  time: string
}

const money = (amount: number) =>
  `KSh ${amount.toLocaleString('en-KE')}`

function App() {
  const [page, setPage] = useState<Page>('Sell')
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [sales, setSales] = useState<Sale[]>([])

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [detailQuantity, setDetailQuantity] = useState(1)

  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [showPayment, setShowPayment] = useState(false)

  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  const [productForm, setProductForm] = useState({
    name: '',
    categoryId: '',
    sku: '',
    costPrice: '',
    price: '',
    stock: '',
    emoji: '📦',
    description: '',
  })

  const [notice, setNotice] = useState('')
  const [categoryOptions, setCategoryOptions] = useState<ApiCategory[]>([])

  async function refreshStoreData() {
    try {
      const [apiCategories, apiProducts, apiSales] = await Promise.all([
        api.getCategories(),
        api.getProducts(),
        api.getSales(),
      ])

      setCategoryOptions(apiCategories)

      setProducts(
        apiProducts
          .filter((product) => product.isActive)
          .map((product) => ({
            id: product.id,
            name: product.name,
            category: product.category?.name ?? 'Uncategorized',
            categoryId: product.categoryId,
            sku: product.sku,
            costPrice: Number(product.costPrice),
            minStockLevel: product.minStockLevel,
            price: Number(product.sellingPrice),
            stock: product.stockQuantity,
            emoji: '📦',
            description: product.description ?? '',
          })),
      )

      setSales(
        apiSales.map((sale) => ({
          id: sale.id,
          receiptNumber: sale.receiptNumber,
          amount: Number(sale.total),
          method: {
            CASH: 'Cash',
            MPESA: 'M-Pesa',
            CARD: 'Card',
            OTHER: 'Other',
          }[sale.paymentMethod],
          items: sale.items.reduce(
            (total, item) => total + item.quantity,
            0,
          ),
          time: new Date(sale.createdAt).toLocaleString(),
        })),
      )
    } catch (error) {
      setNotice(
        error instanceof Error
          ? `Could not load store data: ${error.message}`
          : 'Could not load store data.',
      )
    }
  }

  useEffect(() => {
    void refreshStoreData()
  }, [])

  const categories = [
    'All',
    ...categoryOptions.map((item) => item.name),
  ]

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' || product.category === category

    return matchesSearch && matchesCategory
  })

  const cartDetails = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId)
      return product ? { ...product, quantity: item.quantity } : null
    })
    .filter((item) => item !== null)

  const cartTotal = cartDetails.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  )

  const cartItemCount = cart.reduce(
    (total, item) => total + item.quantity,
    0,
  )

  const todaySales = sales.reduce((total, sale) => total + sale.amount, 0)

  const lowStockProducts = products.filter((product) => product.stock <= product.minStockLevel)


  function showNotice(message: string) {
    setNotice(message)
  }

  function openProductDetails(product: Product) {
    setSelectedProduct(product)
    setDetailQuantity(1)
  }

  function addToCart(product: Product, quantity = 1) {
    if (quantity < 1) return

    const currentQuantity =
      cart.find((item) => item.productId === product.id)?.quantity ?? 0

    if (currentQuantity + quantity > product.stock) {
      showNotice(`Only ${product.stock} units of ${product.name} are available.`)
      return
    }

    setCart((current) => {
      const existing = current.find(
        (item) => item.productId === product.id,
      )

      if (existing) {
        return current.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        )
      }

      return [...current, { productId: product.id, quantity }]
    })

    setSelectedProduct(null)
    showNotice(`${product.name} added to the order.`)
  }

  function changeQuantity(productId: string, change: number) {
    setCart((current) =>
      current
        .map((item) => {
          if (item.productId !== productId) return item

          const product = products.find((p) => p.id === productId)
          const nextQuantity = item.quantity + change

          if (nextQuantity > (product?.stock ?? 0)) {
            showNotice('You cannot add more than the available stock.')
            return item
          }

          return { ...item, quantity: nextQuantity }
        })
        .filter((item) => item.quantity > 0),
    )
  }

  function removeFromCart(productId: string) {
    setCart((current) =>
      current.filter((item) => item.productId !== productId),
    )
  }

  async function completeSale() {
    if (cart.length === 0) {
      showNotice('Your order is empty.')
      return
    }

    const paymentMethods = {
      Cash: 'CASH',
      'M-Pesa': 'MPESA',
      Card: 'CARD',
    } as const

    try {
      await api.createSale({
        userId: TEST_CASHIER_ID,
        paymentMethod: paymentMethods[
          paymentMethod as keyof typeof paymentMethods
        ] ?? 'CASH',
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      })

      setCart([])
      setShowPayment(false)
      setPage('Sell')
      await refreshStoreData()
      showNotice('Sale completed and saved successfully!')
    } catch (error) {
      showNotice(
        error instanceof Error
          ? `Sale could not be completed: ${error.message}`
          : 'Sale could not be completed.',
      )
    }
  }

  async function addStock(productId: string) {
    try {
      await api.restock({
        productId,
        quantity: 5,
        note: 'Manual restock - 5 units',
        userId: TEST_CASHIER_ID,
      })

      await refreshStoreData()
      showNotice('5 units added and saved successfully.')
    } catch (error) {
      showNotice(
        error instanceof Error
          ? `Restock failed: ${error.message}`
          : 'Restock failed.',
      )
    }
  }

  function openAddProduct() {
    setEditingProduct(null)

    setProductForm({
      name: '',
      categoryId: categoryOptions[0]?.id ?? '',
      sku: '',
      costPrice: '',
      price: '',
      stock: '',
      emoji: '📦',
      description: '',
    })

    setShowProductForm(true)
  }

  function openEditProduct(product: Product) {
    setEditingProduct(product)

    setProductForm({
      name: product.name,
      categoryId: product.categoryId,
      sku: product.sku,
      costPrice: String(product.costPrice),
      price: String(product.price),
      stock: String(product.stock),
      emoji: product.emoji,
      description: product.description,
    })

    setShowProductForm(true)
  }

  async function saveProduct() {
    const name = productForm.name.trim()
    const sku = productForm.sku.trim()
    const categoryId = productForm.categoryId
    const description = productForm.description.trim()
    const costPrice = Number(productForm.costPrice)
    const sellingPrice = Number(productForm.price)
    const stockQuantity = Number(productForm.stock)

    if (!name || !sku || !categoryId) {
      showNotice('Enter a product name, SKU and category.')
      return
    }

    if (
      productForm.costPrice.trim() === '' ||
      !Number.isFinite(costPrice) ||
      costPrice < 0
    ) {
      showNotice('Enter a valid cost price.')
      return
    }

    if (
      productForm.price.trim() === '' ||
      !Number.isFinite(sellingPrice) ||
      sellingPrice <= 0
    ) {
      showNotice('Enter a valid selling price greater than zero.')
      return
    }

    if (
      productForm.stock.trim() === '' ||
      !Number.isInteger(stockQuantity) ||
      stockQuantity < 0
    ) {
      showNotice('Enter a valid whole number for stock.')
      return
    }

    try {
      const payload = {
        name,
        sku,
        description,
        costPrice,
        sellingPrice,
        stockQuantity,
        minStockLevel: editingProduct?.minStockLevel ?? 5,
        categoryId,
      }

      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload)
      } else {
        await api.createProduct(payload)
      }

      await refreshStoreData()
      setShowProductForm(false)
      setEditingProduct(null)
      showNotice(
        editingProduct
          ? `${name} updated successfully.`
          : `${name} added successfully.`,
      )
    } catch (error) {
      showNotice(
        error instanceof Error
          ? `Could not save product: ${error.message}`
          : 'Could not save product.',
      )
    }
  }

  async function deleteProduct(product: Product) {
    const isInCart = cart.some(
      (item) => item.productId === product.id,
    )

    if (isInCart) {
      showNotice('Remove this product from the current order before deleting it.')
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${product.name}?`,
    )

    if (!confirmed) return

    try {
      await api.deleteProduct(product.id)
      await refreshStoreData()
      showNotice(`${product.name} deactivated successfully.`)
    } catch (error) {
      showNotice(
        error instanceof Error
          ? `Could not deactivate product: ${error.message}`
          : 'Could not deactivate product.',
      )
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">B</div>
          <div>
            <strong>BizTrack</strong>
            <span>POS & Inventory</span>
          </div>
        </div>

        <nav className="main-nav">
          {(['Sell', 'Inventory', 'Sales', 'Insights'] as Page[]).map(
            (item) => (
              <button
                key={item}
                className={page === item ? 'nav-link active' : 'nav-link'}
                onClick={() => {
                  setPage(item)
                  setNotice('')
                }}
              >
                {item}
                {item === 'Sell' && cartItemCount > 0 && (
                  <span className="nav-count">{cartItemCount}</span>
                )}
              </button>
            ),
          )}
        </nav>

        <div className="user-profile">
          <div className="user-avatar">A</div>
          <div>
            <strong>Admin</strong>
            <span>Store manager</span>
          </div>
        </div>
      </header>

      <main className="main-content">
        {page === 'Sell' && (
          <section className="sell-layout">
            <div className="catalogue">
              <div className="section-heading">
                <div>
                  <p className="overline">POINT OF SALE</p>
                  <h1>Sell products</h1>
                  <p className="muted">
                    Select a product to view its details and add it to an order.
                  </p>
                </div>
              </div>

              {notice && <div className="notice">{notice}</div>}

              <div className="catalogue-tools">
                <input
                  type="search"
                  placeholder="Search products..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />

                <div className="category-filters">
                  {categories.map((item) => (
                    <button
                      key={item}
                      className={
                        category === item
                          ? 'category-chip selected'
                          : 'category-chip'
                      }
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <button
                    className="product-card"
                    key={product.id}
                    onClick={() => openProductDetails(product)}
                    disabled={product.stock === 0}
                  >
                    <div className="product-art">{product.emoji}</div>
                    <div className="product-card-info">
                      <span className="product-category">
                        {product.category}
                      </span>
                      <strong>{product.name}</strong>
                      <span className="product-price">
                        {money(product.price)}
                      </span>
                      <span className="product-stock">
                        {product.stock} in stock
                      </span>
                    </div>
                    <span className="product-view-label">
                      {product.stock === 0 ? 'Out of stock' : 'View details'}
                    </span>
                  </button>
                ))}
              </div>

              {filteredProducts.length === 0 && (
                <p className="empty-state">
                  No products match your search.
                </p>
              )}
            </div>

            <aside className="order-panel">
              <div className="order-heading">
                <div>
                  <p className="overline">CURRENT TRANSACTION</p>
                  <h2>Current order</h2>
                </div>
                <span className="order-count">{cartItemCount} items</span>
              </div>

              {cartDetails.length === 0 ? (
                <div className="empty-cart">
                  <div className="empty-cart-icon">🛒</div>
                  <strong>Your order is empty</strong>
                  <p>Select products from the catalogue to get started.</p>
                </div>
              ) : (
                <div className="cart-items">
                  {cartDetails.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <div className="cart-item-icon">{item.emoji}</div>

                      <div className="cart-item-details">
                        <strong>{item.name}</strong>
                        <span>{money(item.price)} each</span>

                        <div className="quantity-controls">
                          <button
                            onClick={() => changeQuantity(item.id, -1)}
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            onClick={() => changeQuantity(item.id, 1)}
                            aria-label={`Increase ${item.name} quantity`}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="cart-item-total">
                        <strong>{money(item.price * item.quantity)}</strong>
                        <button
                          className="remove-item"
                          onClick={() => removeFromCart(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="order-summary">
                <div>
                  <span>Subtotal</span>
                  <strong>{money(cartTotal)}</strong>
                </div>
                <div>
                  <span>Tax</span>
                  <strong>{money(0)}</strong>
                </div>
                <div className="order-total">
                  <span>Total</span>
                  <strong>{money(cartTotal)}</strong>
                </div>

                <button
                  className="checkout-button"
                  disabled={cart.length === 0}
                  onClick={() => setShowPayment(true)}
                >
                  Proceed to payment
                </button>

                <button
                  className="clear-button"
                  disabled={cart.length === 0}
                  onClick={() => setCart([])}
                >
                  Clear order
                </button>
              </div>
            </aside>
          </section>
        )}

        {page === 'Inventory' && (
          <section className="simple-page">
            <div className="section-heading">
              <div>
                <p className="overline">YOUR PRODUCTS</p>
                <h1>Inventory</h1>
                <p className="muted">
                  See what's available and keep your shelves stocked.
                </p>
              </div>

              <div className="inventory-actions">
                <span className="inventory-count">
                  {products.length} products
                </span>

                <button
                  className="checkout-button"
                  onClick={openAddProduct}
                >
                  + Add product
                </button>
              </div>
            </div>

            {notice && <div className="notice">{notice}</div>}

            <div className="inventory-table">
              <div className="inventory-row inventory-head">
                <span>PRODUCT</span>
                <span>CATEGORY</span>
                <span>SELLING PRICE</span>
                <span>IN STOCK</span>
                <span>ACTIONS</span>
              </div>

              {products.map((product) => (
                <div className="inventory-row" key={product.id}>
                  <strong>
                    {product.emoji} {product.name}
                  </strong>

                  <span>{product.category}</span>
                  <span>{money(product.price)}</span>

                  <span
                    className={
                      product.stock <= product.minStockLevel ? 'stock-low' : 'stock-good'
                    }
                  >
                    {product.stock} units
                    {product.stock <= product.minStockLevel && (
                      <small>Low stock</small>
                    )}
                  </span>

                  <div className="inventory-row-actions">
                    <button
                      className="restock-button"
                      onClick={() => addStock(product.id)}
                    >
                      + Add 5
                    </button>

                    <button
                      className="edit-button"
                      onClick={() => openEditProduct(product)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => deleteProduct(product)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {products.length === 0 && (
                <p className="empty-state">
                  No products yet. Add your first product to get started.
                </p>
              )}
            </div>

            <p className="helper-text">
              Product and stock changes are saved to your database.
            </p>
          </section>
        )}

        {page === 'Sales' && (
          <section className="simple-page">
            <div className="section-heading">
              <div>
                <p className="overline">TRANSACTION HISTORY</p>
                <h1>Sales</h1>
                <p className="muted">
                  Review completed transactions from your store.
                </p>
              </div>
            </div>

            {notice && <div className="notice">{notice}</div>}

            <div className="sales-summary">
              <div className="summary-card">
                <span>Recorded sales</span>
                <strong>{sales.length}</strong>
              </div>
              <div className="summary-card">
                <span>Total recorded revenue</span>
                <strong>{money(todaySales)}</strong>
              </div>
            </div>

            <div className="inventory-table">
              <div className="sales-row sales-head">
                <span>SALE ID</span>
                <span>DATE / TIME</span>
                <span>ITEMS</span>
                <span>PAYMENT</span>
                <span>TOTAL</span>
              </div>

              {sales.map((sale) => (
                <div className="sales-row" key={sale.id}>
                  <strong>#{sale.receiptNumber ?? sale.id}</strong>
                  <span>{sale.time}</span>
                  <span>{sale.items}</span>
                  <span>{sale.method}</span>
                  <strong>{money(sale.amount)}</strong>
                </div>
              ))}

              {sales.length === 0 && (
                <p className="empty-state">
                  No completed sales yet.
                </p>
              )}
            </div>
          </section>
        )}

        {page === 'Insights' && (
          <section className="simple-page">
            <div className="section-heading">
              <div>
                <p className="overline">YOUR BUSINESS AT A GLANCE</p>
                <h1>Insights</h1>
                <p className="muted">
                  Useful signals to help you make better stock decisions.
                </p>
              </div>
            </div>

            <div className="insight-summary-grid">
              <div className="insight-summary-card">
                <span>Recorded revenue</span>
                <strong>{money(todaySales)}</strong>
                <small>Across {sales.length} recorded transactions</small>
              </div>

              <div className="insight-summary-card">
                <span>Products in catalogue</span>
                <strong>{products.length}</strong>
                <small>Different products listed</small>
              </div>

              <div className="insight-summary-card">
                <span>Low-stock products</span>
                <strong>{lowStockProducts.length}</strong>
                <small>Products at or below their minimum stock level</small>
              </div>
            </div>

            <div className="insights-section">
              <div className="section-heading">
                <div>
                  <h2>Stock that needs attention</h2>
                  <p className="muted">
                    These products may need restocking soon.
                  </p>
                </div>
              </div>

              {lowStockProducts.length > 0 ? (
                <div className="insight-list">
                  {lowStockProducts.map((product) => (
                    <div className="insight-item" key={product.id}>
                      <div className="insight-product-icon">
                        {product.emoji}
                      </div>
                      <div>
                        <strong>{product.name}</strong>
                        <span>{product.category}</span>
                      </div>
                      <div className="insight-stock">
                        <strong>{product.stock} left</strong>
                        <span>Consider restocking</span>
                      </div>
                      <button
                        className="restock-button"
                        onClick={() => addStock(product.id)}
                      >
                        + Add 5
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-state">
                  All products have more than 5 units in stock.
                </p>
              )}
            </div>

            <div className="insights-section">
              <h2>Inventory overview</h2>
              <p className="muted">
                Current stock quantities across your catalogue.
              </p>

              <div className="insight-list">
                {products.map((product) => (
                  <div className="insight-item" key={product.id}>
                    <div className="insight-product-icon">
                      {product.emoji}
                    </div>
                    <div>
                      <strong>{product.name}</strong>
                      <span>{product.category}</span>
                    </div>
                    <div className="insight-stock">
                      <strong>{product.stock} units</strong>
                      <span>{money(product.price)} each</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {selectedProduct && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedProduct(null)}
        >
          <section
            className="product-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-details-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close product details"
            >
              ×
            </button>

            <div className="details-product-art">
              {selectedProduct.emoji}
            </div>

            <span className="product-category">
              {selectedProduct.category}
            </span>

            <h2 id="product-details-title">
              {selectedProduct.name}
            </h2>

            <strong className="details-price">
              {money(selectedProduct.price)}
            </strong>

            <p className="details-description">
              {selectedProduct.description}
            </p>

            <div className="details-stock">
              <span>Available stock</span>
              <strong>{selectedProduct.stock} units</strong>
            </div>

            <div className="details-quantity">
              <span>Quantity</span>
              <div className="quantity-controls">
                <button
                  onClick={() =>
                    setDetailQuantity((quantity) =>
                      Math.max(1, quantity - 1),
                    )
                  }
                  disabled={detailQuantity <= 1}
                >
                  −
                </button>
                <span>{detailQuantity}</span>
                <button
                  onClick={() =>
                    setDetailQuantity((quantity) =>
                      Math.min(selectedProduct.stock, quantity + 1),
                    )
                  }
                  disabled={detailQuantity >= selectedProduct.stock}
                >
                  +
                </button>
              </div>
            </div>

            <button
              className="checkout-button"
              disabled={selectedProduct.stock === 0}
              onClick={() => addToCart(selectedProduct, detailQuantity)}
            >
              Add to order · {money(selectedProduct.price * detailQuantity)}
            </button>

            <button
              className="clear-button"
              onClick={() => setSelectedProduct(null)}
            >
              Continue browsing
            </button>
          </section>
        </div>
      )}

      {showProductForm && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setShowProductForm(false)
            setEditingProduct(null)
          }}
        >
          <section
            className="product-form-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => {
                setShowProductForm(false)
                setEditingProduct(null)
              }}
              aria-label="Close product form"
            >
              ×
            </button>

            <p className="overline">PRODUCT MANAGEMENT</p>
            <h2 id="product-form-title">
              {editingProduct ? 'Edit product' : 'Add a product'}
            </h2>
            <p className="muted">
              Enter the product details below.
            </p>

            <form
              className="product-form"
              onSubmit={(event) => {
                event.preventDefault()
                saveProduct()
              }}
            >
              <label>
                Product name
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(event) =>
                    setProductForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="e.g. Maize flour 2kg"
                  required
                />
              </label>

              <label>
                SKU
                <input
                  type="text"
                  value={productForm.sku}
                  onChange={(event) =>
                    setProductForm((current) => ({
                      ...current,
                      sku: event.target.value,
                    }))
                  }
                  placeholder="e.g. MF-002"
                  required
                />
              </label>

              <label>
                Category
                <select
                  value={productForm.categoryId}
                  onChange={(event) =>
                    setProductForm((current) => ({
                      ...current,
                      categoryId: event.target.value,
                    }))
                  }
                  required
                >
                  <option value="">Choose a category</option>
                  {categoryOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Cost price (KSh)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productForm.costPrice}
                  onChange={(event) =>
                    setProductForm((current) => ({
                      ...current,
                      costPrice: event.target.value,
                    }))
                  }
                  placeholder="0.00"
                  required
                />
              </label>

              <div className="product-form-row">
                <label>
                  Selling price (KSh)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={productForm.price}
                    onChange={(event) =>
                      setProductForm((current) => ({
                        ...current,
                        price: event.target.value,
                      }))
                    }
                    placeholder="0.00"
                    required
                  />
                </label>

                <label>
                  Stock quantity
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={productForm.stock}
                    onChange={(event) =>
                      setProductForm((current) => ({
                        ...current,
                        stock: event.target.value,
                      }))
                    }
                    placeholder="0"
                    required
                  />
                </label>
              </div>

              <label>
                Product emoji
                <input
                  type="text"
                  value={productForm.emoji}
                  onChange={(event) =>
                    setProductForm((current) => ({
                      ...current,
                      emoji: event.target.value,
                    }))
                  }
                  placeholder="📦"
                />
              </label>

              <label>
                Description
                <textarea
                  value={productForm.description}
                  onChange={(event) =>
                    setProductForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="A short description of the product..."
                  rows={3}
                  required
                />
              </label>

              <div className="product-form-actions">
                <button
                  type="button"
                  className="clear-button"
                  onClick={() => {
                    setShowProductForm(false)
                    setEditingProduct(null)
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="checkout-button">
                  {editingProduct ? 'Save changes' : 'Add product'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {showPayment && (
        <div
          className="modal-backdrop"
          onClick={() => setShowPayment(false)}
        >
          <section
            className="payment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowPayment(false)}
              aria-label="Close payment"
            >
              ×
            </button>

            <p className="overline">COMPLETE TRANSACTION</p>
            <h2 id="payment-title">Payment</h2>
            <p className="muted">
              Select how the customer is paying.
            </p>

            <div className="payment-total">
              <span>Amount due</span>
              <strong>{money(cartTotal)}</strong>
            </div>

            <div className="payment-methods">
              {['Cash', 'M-Pesa', 'Card'].map((method) => (
                <button
                  key={method}
                  className={
                    paymentMethod === method
                      ? 'payment-method selected'
                      : 'payment-method'
                  }
                  onClick={() => setPaymentMethod(method)}
                >
                  {method}
                </button>
              ))}
            </div>

            <button
              className="checkout-button"
              onClick={completeSale}
            >
              Complete sale
            </button>

            <button
              className="clear-button"
              onClick={() => setShowPayment(false)}
            >
              Go back
            </button>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
