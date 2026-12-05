
import { useMemo, useState } from 'react'
import './App.css'

type Page = 'Sell' | 'Inventory' | 'Sales' | 'Insights'

type Product = {
  id: number
  name: string
  category: string
  price: number
  stock: number
  emoji: string
  description: string
}

type CartItem = {
  productId: number
  quantity: number
}

type Sale = {
  id: number
  amount: number
  method: string
  items: number
  time: string
}

const initialProducts: Product[] = [
  {
    id: 1,
    name: 'Fresh Milk 500ml',
    category: 'Groceries',
    price: 65,
    stock: 24,
    emoji: '🥛',
    description: 'Fresh, quality milk for everyday use.',
  },
  {
    id: 2,
    name: 'White Bread',
    category: 'Bakery',
    price: 70,
    stock: 18,
    emoji: '🍞',
    description: 'Soft, freshly baked white bread.',
  },
  {
    id: 3,
    name: 'Sugar 1kg',
    category: 'Groceries',
    price: 180,
    stock: 12,
    emoji: '🍚',
    description: 'Quality household white sugar.',
  },
  {
    id: 4,
    name: 'Cooking Oil 1L',
    category: 'Groceries',
    price: 320,
    stock: 8,
    emoji: '🫒',
    description: 'Cooking oil for everyday meal preparation.',
  },
  {
    id: 5,
    name: ' Bottled Water 1L',
    category: 'Drinks',
    price: 60,
    stock: 30,
    emoji: '💧',
    description: 'Refreshing bottled drinking water.',
  },
  {
    id: 6,
    name: 'Bathing Soap',
    category: 'Personal Care',
    price: 100,
    stock: 5,
    emoji: '🧼',
    description: 'Everyday bathing soap.',
  },
  {
    id: 7,
    name: 'Toothpaste',
    category: 'Personal Care',
    price: 150,
    stock: 3,
    emoji: '🪥',
    description: 'Daily toothpaste for oral hygiene.',
  },
  {
    id: 8,
    name: 'Potato Crisps',
    category: 'Snacks',
    price: 50,
    stock: 16,
    emoji: '🍟',
    description: 'Crispy and tasty potato snack.',
  },
]

const initialSales: Sale[] = [
  { id: 1001, amount: 450, method: 'Cash', items: 4, time: 'Today, 9:15 AM' },
  { id: 1002, amount: 780, method: 'M-Pesa', items: 5, time: 'Today, 10:32 AM' },
  { id: 1003, amount: 250, method: 'Cash', items: 2, time: 'Today, 11:08 AM' },
]

const money = (amount: number) =>
  `KSh ${amount.toLocaleString('en-KE')}`

function App() {
  const [page, setPage] = useState<Page>('Sell')
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [cart, setCart] = useState<CartItem[]>([])
  const [sales, setSales] = useState<Sale[]>(initialSales)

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
    category: '',
    price: '',
    stock: '',
    emoji: '📦',
    description: '',
  })

  const [notice, setNotice] = useState('')

  const categories = [
    'All',
    ...new Set(products.map((product) => product.category)),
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

  const lowStockProducts = products.filter((product) => product.stock <= 5)

  const topSellingProducts = useMemo(() => {
    const quantities = new Map<number, number>()

    sales.forEach((sale) => {
      // Demo sales are used for the sales summary.
      // Product-level sales tracking will be connected to the backend later.
      quantities.set(sale.id, sale.items)
    })

    return quantities
  }, [sales])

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

  function changeQuantity(productId: number, change: number) {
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

  function removeFromCart(productId: number) {
    setCart((current) =>
      current.filter((item) => item.productId !== productId),
    )
  }

  function completeSale() {
    if (cart.length === 0) {
      showNotice('Your order is empty.')
      return
    }

    const sale: Sale = {
      id: Date.now(),
      amount: cartTotal,
      method: paymentMethod,
      items: cartItemCount,
      time: new Date().toLocaleString(),
    }

    setSales((current) => [sale, ...current])

    setProducts((current) =>
      current.map((product) => {
        const soldItem = cart.find(
          (item) => item.productId === product.id,
        )

        return soldItem
          ? { ...product, stock: product.stock - soldItem.quantity }
          : product
      }),
    )

    setCart([])
    setShowPayment(false)
    setPage('Sell')
    showNotice('Sale completed successfully!')
  }

  function addStock(productId: number) {
    setProducts((current) =>
      current.map((product) =>
        product.id === productId
          ? { ...product, stock: product.stock + 5 }
          : product,
      ),
    )

    showNotice('5 units added to stock.')
  }

  function openAddProduct() {
    setEditingProduct(null)

    setProductForm({
      name: '',
      category: '',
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
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      emoji: product.emoji,
      description: product.description,
    })

    setShowProductForm(true)
  }

  function saveProduct() {
    const name = productForm.name.trim()
    const productCategory = productForm.category.trim()
    const description = productForm.description.trim()
    const price = Number(productForm.price)
    const stock = Number(productForm.stock)

    if (!name || !productCategory || !description) {
      showNotice('Please complete all product fields.')
      return
    }

    if (
      productForm.price.trim() === '' ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      showNotice('Enter a valid selling price greater than zero.')
      return
    }

    if (
      productForm.stock.trim() === '' ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      showNotice('Enter a valid whole number for stock.')
      return
    }

    if (editingProduct) {
      setProducts((current) =>
        current.map((product) =>
          product.id === editingProduct.id
            ? {
                ...product,
                name,
                category: productCategory,
                description,
                price,
                stock,
                emoji: productForm.emoji || '📦',
              }
            : product,
        ),
      )

      showNotice(`${name} updated successfully.`)
    } else {
      const newProduct: Product = {
        id: Date.now(),
        name,
        category: productCategory,
        description,
        price,
        stock,
        emoji: productForm.emoji || '📦',
      }

      setProducts((current) => [...current, newProduct])
      showNotice(`${name} added successfully.`)
    }

    setShowProductForm(false)
    setEditingProduct(null)
  }

  function deleteProduct(product: Product) {
    const isInCart = cart.some(
      (item) => item.productId === product.id,
    )

    if (isInCart) {
      showNotice('Remove this product from the current order before deleting it.')
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${product.name}?`,
    )

    if (!confirmed) return

    setProducts((current) =>
      current.filter((item) => item.id !== product.id),
    )

    showNotice(`${product.name} deleted successfully.`)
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
                      product.stock <= 5 ? 'stock-low' : 'stock-good'
                    }
                  >
                    {product.stock} units
                    {product.stock <= 5 && (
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
              Stock changes are currently stored in browser memory. They will
              be saved permanently when we connect the backend.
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
                  <strong>#{sale.id}</strong>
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
                <small>Products with 5 units or fewer</small>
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
                Category
                <input
                  type="text"
                  value={productForm.category}
                  onChange={(event) =>
                    setProductForm((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                  placeholder="e.g. Groceries"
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
