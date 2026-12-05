
import { useMemo, useState } from 'react'
import './App.css'

type Product = {
  id: number
  name: string
  category: string
  price: number
  stock: number
  emoji: string
  description: string
}

type Sale = {
  id: string
  amount: number
  method: string
  items: number
  time: string
}

const initialProducts: Product[] = [
  {
    id: 1,
    name: 'Wireless Headphones',
    category: 'Electronics',
    price: 4500,
    stock: 12,
    emoji: '🎧',
    description: 'Comfortable wireless headphones with clear sound, a built-in microphone and a long-lasting battery. Ideal for music, calls and everyday use.',
  },
  {
    id: 2,
    name: 'Cotton T-Shirt',
    category: 'Clothing',
    price: 1200,
    stock: 25,
    emoji: '👕',
    description: 'A soft, breathable cotton T-shirt designed for everyday comfort. Easy to pair with jeans, shorts or casual outfits.',
  },
  {
    id: 3,
    name: 'USB-C Charger',
    category: 'Electronics',
    price: 1500,
    stock: 3,
    emoji: '🔌',
    description: 'A compact USB-C charger for compatible phones and devices. Convenient for home, office and travel use.',
  },
  {
    id: 4,
    name: 'Notebook A5',
    category: 'Stationery',
    price: 250,
    stock: 40,
    emoji: '📓',
    description: 'A practical A5 notebook for taking notes, planning tasks, journaling and keeping everyday records.',
  },
  {
    id: 5,
    name: 'Water Bottle',
    category: 'Accessories',
    price: 800,
    stock: 18,
    emoji: '🧴',
    description: 'A reusable water bottle for carrying drinks to work, school, the gym or when travelling.',
  },
  {
    id: 6,
    name: 'Smart Watch',
    category: 'Electronics',
    price: 6500,
    stock: 7,
    emoji: '⌚',
    description: 'A stylish smartwatch for keeping track of daily activity and viewing notifications while on the move.',
  },
  {
    id: 7,
    name: 'Denim Jeans',
    category: 'Clothing',
    price: 2800,
    stock: 14,
    emoji: '👖',
    description: 'Classic denim jeans designed for everyday wear, with a versatile style that works for casual occasions.',
  },
  {
    id: 8,
    name: 'Backpack',
    category: 'Accessories',
    price: 2200,
    stock: 2,
    emoji: '🎒',
    description: 'A practical everyday backpack with space for personal essentials, books and other items.',
  },
]

const money = (amount: number) =>
  `KSh ${amount.toLocaleString('en-KE')}`

function App() {
  const [page, setPage] = useState('Sell')
  const [products, setProducts] = useState(initialProducts)
  const [cart, setCart] = useState<{ productId: number; quantity: number }[]>([])
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [detailQuantity, setDetailQuantity] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState('M-Pesa')
  const [showPayment, setShowPayment] = useState(false)
  const [notice, setNotice] = useState('')

  const [sales, setSales] = useState<Sale[]>([
    { id: 'BT-1001', amount: 4500, method: 'M-Pesa', items: 1, time: '10:42 AM' },
    { id: 'BT-1002', amount: 2800, method: 'Cash', items: 2, time: '11:15 AM' },
  ])

  const categories = ['All', ...new Set(products.map((product) => product.category))]

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      category === 'All' || product.category === category

    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase())

    return matchesCategory && matchesSearch
  })

  const cartItems = useMemo(
    () =>
      cart.map((line) => ({
        ...line,
        product: products.find(
          (product) => product.id === line.productId
        )!,
      })),
    [cart, products]
  )

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  )

  const total = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )

  const lowStock = products.filter((product) => product.stock <= 5)

  function openProductDetails(product: Product) {
    setSelectedProduct(product)
    setDetailQuantity(1)
    setNotice('')
  }

  function addToCart(product: Product, quantity = 1) {
    const existingItem = cart.find(
      (item) => item.productId === product.id
    )

    const currentQuantity = existingItem?.quantity ?? 0
    const requestedQuantity = currentQuantity + quantity

    if (quantity < 1) return

    if (requestedQuantity > product.stock) {
      setNotice(`Only ${product.stock} units of ${product.name} are available.`)
      return
    }

    setCart((current) => {
      const existing = current.find(
        (item) => item.productId === product.id
      )

      if (existing) {
        return current.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }

      return [
        ...current,
        { productId: product.id, quantity },
      ]
    })

    setSelectedProduct(null)
    setDetailQuantity(1)
    setNotice(`${product.name} added to your order.`)
  }

  function changeQuantity(productId: number, amount: number) {
    const product = products.find(
      (item) => item.id === productId
    )

    if (!product) return

    const cartItem = cart.find(
      (item) => item.productId === productId
    )

    if (!cartItem) return

    const newQuantity = cartItem.quantity + amount

    if (newQuantity > product.stock) {
      setNotice(`Only ${product.stock} units of ${product.name} are available.`)
      return
    }

    setCart((current) =>
      current
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    )

    setNotice('')
  }

  function completeSale() {
    if (cart.length === 0) return

    const sale: Sale = {
      id: `BT-${Date.now().toString().slice(-6)}`,
      amount: total,
      method: paymentMethod,
      items: totalItems,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }

    setProducts((current) =>
      current.map((product) => {
        const sold = cart.find(
          (item) => item.productId === product.id
        )

        return sold
          ? { ...product, stock: product.stock - sold.quantity }
          : product
      })
    )

    setSales((current) => [sale, ...current])
    setCart([])
    setShowPayment(false)
    setNotice(`Sale completed successfully! Receipt: ${sale.id}`)
  }

  function addStock(productId: number) {
    setProducts((current) =>
      current.map((product) =>
        product.id === productId
          ? { ...product, stock: product.stock + 5 }
          : product
      )
    )

    setNotice('Stock updated successfully. Added 5 units.')
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <a
          className="brand"
          href="#"
          onClick={(event) => {
            event.preventDefault()
            setPage('Sell')
          }}
        >
          <span className="brand-mark">B</span>
          <span>BizTrack</span>
          <small>POS</small>
        </a>

        <nav className="main-nav">
          {[
            { name: 'Sell', icon: '＋' },
            { name: 'Inventory', icon: '▤' },
            { name: 'Sales', icon: '↗' },
            { name: 'Insights', icon: '✦' },
          ].map((item) => (
            <button
              key={item.name}
              className={
                page === item.name
                  ? 'nav-link selected'
                  : 'nav-link'
              }
              onClick={() => {
                setPage(item.name)
                setNotice('')
              }}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="store-label">
          <span className="online-dot"></span>
          <span>My Store</span>
          <span className="user-avatar">A</span>
        </div>
      </header>

      <main className="workspace">
        {page === 'Sell' && (
          <div className="sell-layout">
            <section className="catalogue">
              <div className="section-heading">
                <div>
                  <p className="overline">POINT OF SALE</p>
                  <h1>New sale</h1>
                  <p className="muted">
                    Browse products and select what the customer wants to buy.
                  </p>
                </div>
              </div>

              <label className="product-search">
                <span>⌕</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products by name..."
                />

                {search && (
                  <button
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
              </label>

              <div className="category-list">
                {categories.map((item) => (
                  <button
                    key={item}
                    className={
                      category === item
                        ? 'category-chip chosen'
                        : 'category-chip'
                    }
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="product-grid">
                {filteredProducts.map((product) => {
                  const quantityInCart =
                    cart.find(
                      (item) => item.productId === product.id
                    )?.quantity ?? 0

                  const available = product.stock - quantityInCart

                  return (
                    <button
                      key={product.id}
                      className="product-card"
                      onClick={() => openProductDetails(product)}
                    >
                      <span className="product-emoji">
                        {product.emoji}
                      </span>

                      <span className="product-name">
                        {product.name}
                      </span>

                      <span className="product-bottom">
                        <strong>{money(product.price)}</strong>
                        <small>
                          {available} available
                        </small>
                      </span>

                      <span className="product-view-label">
                        View details 
                      </span>

                      {quantityInCart > 0 && (
                        <span className="in-cart">
                          {quantityInCart} in order
                        </span>
                      )}
                    </button>
                  )
                })}

                {filteredProducts.length === 0 && (
                  <p className="empty-state">
                    No products found. Try another search.
                  </p>
                )}
              </div>
            </section>

            <aside className="order-panel">
              <div className="order-heading">
                <div>
                  <p className="overline">CURRENT ORDER</p>
                  <h2>Customer's order</h2>
                </div>

                <span className="item-count">
                  {totalItems} items
                </span>
              </div>

              <div className="customer-row">
                <span className="customer-icon">♙</span>

                <div>
                  <strong>Walk-in Customer</strong>
                  <small>General customer</small>
                </div>

                <button
                  aria-label="Change customer"
                  title="Customer selection coming soon"
                >
                  ⌄
                </button>
              </div>

              <div className="order-items">
                {cartItems.length === 0 ? (
                  <div className="empty-cart">
                    <span>🛍️</span>
                    <strong>Your order is empty</strong>
                    <p>Select a product to get started.</p>
                  </div>
                ) : (
                  cartItems.map((item) => (
                    <div
                      className="order-item"
                      key={item.productId}
                    >
                      <span className="cart-emoji">
                        {item.product.emoji}
                      </span>

                      <div className="order-product">
                        <strong>{item.product.name}</strong>
                        <small>
                          {money(item.product.price)} each
                        </small>

                        <div className="quantity-controls">
                          <button
                            onClick={() =>
                              changeQuantity(item.productId, -1)
                            }
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() =>
                              changeQuantity(item.productId, 1)
                            }
                            aria-label="Increase quantity"
                            disabled={item.quantity >= item.product.stock}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <strong className="line-total">
                        {money(
                          item.product.price * item.quantity
                        )}
                      </strong>
                    </div>
                  ))
                )}
              </div>

              <div className="order-footer">
                <div className="total-line">
                  <span>Subtotal</span>
                  <strong>{money(total)}</strong>
                </div>

                <div className="total-line">
                  <span>Tax</span>
                  <span>Included</span>
                </div>

                <div className="grand-total">
                  <span>Total due</span>
                  <strong>{money(total)}</strong>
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
                  onClick={() => setCart([])}
                  disabled={cart.length === 0}
                >
                  Clear order
                </button>
              </div>
            </aside>
          </div>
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

              <div className="inventory-count">
                {products.length} products
              </div>
            </div>

            {notice && <div className="notice">{notice}</div>}

            <div className="inventory-table">
              <div className="inventory-row inventory-head">
                <span>PRODUCT</span>
                <span>CATEGORY</span>
                <span>SELLING PRICE</span>
                <span>IN STOCK</span>
                <span>ACTION</span>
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
                      product.stock <= 5
                        ? 'stock-low'
                        : 'stock-good'
                    }
                  >
                    {product.stock} units

                    {product.stock <= 5 && (
                      <small>Low stock</small>
                    )}
                  </span>

                  <button
                    className="restock-button"
                    onClick={() => addStock(product.id)}
                  >
                    ＋ Add 5
                  </button>
                </div>
              ))}
            </div>

            <p className="helper-text">
              For this prototype, Add 5 simulates receiving new stock.
              Stock changes are currently stored in browser memory.
            </p>
          </section>
        )}

        {page === 'Sales' && (
          <section className="simple-page">
            <div className="section-heading">
              <div>
                <p className="overline">TRANSACTION RECORDS</p>
                <h1>Sales</h1>
                <p className="muted">
                  A record of completed customer orders.
                </p>
              </div>

              <div className="inventory-count">
                {sales.length} transactions
              </div>
            </div>

            <div className="sales-list">
              <div className="sale-row sale-head">
                <span>RECEIPT</span>
                <span>TIME</span>
                <span>ITEMS</span>
                <span>PAYMENT</span>
                <span>AMOUNT</span>
              </div>

              {sales.map((sale) => (
                <div className="sale-row" key={sale.id}>
                  <strong>{sale.id}</strong>
                  <span>{sale.time}</span>
                  <span>{sale.items}</span>
                  <span>{sale.method}</span>
                  <strong>{money(sale.amount)}</strong>
                </div>
              ))}
            </div>

            <p className="helper-text">
              Completed sales in this prototype are stored only until
              the page is refreshed.
            </p>
          </section>
        )}

        {page === 'Insights' && (
          <section className="simple-page">
            <div className="section-heading">
              <div>
                <p className="overline">HELPFUL BUSINESS UPDATES</p>
                <h1>Business insights</h1>
                <p className="muted">
                  A few useful things to help you stay on top of your shop.
                </p>
              </div>
            </div>

            <div className="insight-cards">
              <article className="insight-card">
                <span className="insight-symbol">📦</span>

                <div>
                  <h3>Products running low</h3>
                  <p>
                    {lowStock.length} products have 5 or fewer units
                    remaining. Consider restocking them soon.
                  </p>

                  <button onClick={() => setPage('Inventory')}>
                    Review inventory 
                  </button>
                </div>
              </article>

              <article className="insight-card">
                <span className="insight-symbol">🧾</span>

                <div>
                  <h3>Sales recorded</h3>
                  <p>
                    You have {sales.length} completed transactions
                    in this demo session.
                  </p>

                  <button onClick={() => setPage('Sales')}>
                    View sales 
                  </button>
                </div>
              </article>

              <article className="insight-card">
                <span className="insight-symbol">💡</span>

                <div>
                  <h3>Keep stock accurate</h3>
                  <p>
                    Record new stock whenever deliveries arrive,
                    and complete sales through the POS to update quantities.
                  </p>

                  <button onClick={() => setPage('Inventory')}>
                    Manage stock 
                  </button>
                </div>
              </article>
            </div>
          </section>
        )}
      </main>

      {notice && page === 'Sell' && (
        <div className="toast" role="status">
          {notice}

          <button
            onClick={() => setNotice('')}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}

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

            <p className="overline">
              {selectedProduct.category}
            </p>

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

              <strong
                className={
                  selectedProduct.stock <= 5
                    ? 'stock-low'
                    : 'stock-good'
                }
              >
                {selectedProduct.stock} units
              </strong>
            </div>

            <div className="details-quantity">
              <span>Quantity</span>

              <div className="quantity-controls">
                <button
                  onClick={() =>
                    setDetailQuantity((quantity) =>
                      Math.max(1, quantity - 1)
                    )
                  }
                  disabled={detailQuantity <= 1}
                  aria-label="Decrease quantity"
                >
                  −
                </button>

                <span>{detailQuantity}</span>

                <button
                  onClick={() =>
                    setDetailQuantity((quantity) =>
                      Math.min(selectedProduct.stock, quantity + 1)
                    )
                  }
                  disabled={
                    detailQuantity >= selectedProduct.stock
                  }
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <button
              className="checkout-button"
              disabled={selectedProduct.stock === 0}
              onClick={() =>
                addToCart(selectedProduct, detailQuantity)
              }
            >
              {selectedProduct.stock === 0
                ? 'Out of stock'
                : `Add to order · ${money(
                    selectedProduct.price * detailQuantity
                  )}`}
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

      {showPayment && (
        <div
          className="modal-backdrop"
          onClick={() => setShowPayment(false)}
        >
          <section
            className="payment-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowPayment(false)}
            >
              ×
            </button>

            <p className="overline">CHECKOUT</p>
            <h2>Receive payment</h2>

            <p className="muted">
              Choose how the customer is paying.
            </p>

            <div className="payment-total">
              <span>Total to pay</span>
              <strong>{money(total)}</strong>
            </div>

            <div className="payment-options">
              {['M-Pesa', 'Cash', 'Card'].map((method) => (
                <button
                  key={method}
                  className={
                    paymentMethod === method
                      ? 'payment-option chosen'
                      : 'payment-option'
                  }
                  onClick={() => setPaymentMethod(method)}
                >
                  <span>
                    {method === 'M-Pesa'
                      ? '📱'
                      : method === 'Cash'
                        ? '💵'
                        : '💳'}
                  </span>

                  {method}

                  {paymentMethod === method && (
                    <span className="checkmark">✓</span>
                  )}
                </button>
              ))}
            </div>

            <button
              className="checkout-button"
              onClick={completeSale}
            >
              Confirm demo payment
            </button>

            <p className="demo-note">
              Demo only — no real payment will be processed.
            </p>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
