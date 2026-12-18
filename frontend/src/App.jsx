
import { useEffect, useState } from 'react'
import './App.css'
import Auth from './Auth'
const API_URL = 'https://spendwise-cvdy.onrender.com'


const categories = [
  'Food', 'Shopping', 'Transport', 'Bills',
  'Entertainment', 'Health', 'Education', 'Salary',
  'Freelance', 'Other'
]

const money = value =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value)

function Dashboard({ token, user, onLogout }) {
  
const [transactions, setTransactions] = useState([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState('')


  const [budget, setBudget] = useState(() => {
    return Number(localStorage.getItem('spendwise-budget')) || 10000
  })

  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('Expense')
  const [category, setCategory] = useState('Food')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [activePage, setActivePage] = useState('Dashboard')
  const [chatMessages, setChatMessages] = useState([
  {
    role: 'assistant',
    content: 'Hello! 👋 I am your SpendWise AI Assistant. Ask me anything about your income, expenses, and savings!'
  }
])

const [chatInput, setChatInput] = useState('')
const [chatLoading, setChatLoading] = useState(false)

  
useEffect(() => {
  const fetchTransactions = async () => {
    try {
      const response = await fetch(
  'http://localhost:5000/api/transactions',
  { headers: { Authorization: `Bearer ${token}` } }
)

      if (!response.ok) {
        throw new Error('Failed to fetch transactions')
      }

      const data = await response.json()

      const formattedData = data.map(item => ({
        ...item,
        id: item._id,
        type: item.type === 'income' ? 'Income' : 'Expense',
        date: item.date.slice(0, 10)
      }))

      setTransactions(formattedData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  fetchTransactions()
}, [])


  useEffect(() => {
    localStorage.setItem('spendwise-budget', String(budget))
  }, [budget])

  const income = transactions
    .filter(item => item.type === 'Income')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const expenses = transactions
    .filter(item => item.type === 'Expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  const balance = income - expenses
  const remainingBudget = budget - expenses
  const budgetPercentage = budget > 0
    ? Math.min((expenses / budget) * 100, 100)
    : 0

  const filteredTransactions = transactions
    .filter(item => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' || item.type === filter

      return matchesSearch && matchesFilter
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const categoryTotals = categories
    .map(cat => ({
      name: cat,
      total: transactions
        .filter(item => item.type === 'Expense' && item.category === cat)
        .reduce((sum, item) => sum + Number(item.amount), 0)
    }))
    .filter(item => item.total > 0)
    .sort((a, b) => b.total - a.total)

  
const addTransaction = async (e) => {
  e.preventDefault()

  if (!title.trim() || !amount || Number(amount) <= 0) return

  try {
    const response = await fetch(
      'http://localhost:5000/api/transactions',
      {
        method: 'POST',
        headers: {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`
},
        body: JSON.stringify({
          title: title.trim(),
          amount: Number(amount),
          type: type.toLowerCase(),
          category,
          date
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to add transaction')
    }

    const newTransaction = {
      ...data,
      id: data._id,
      type: data.type === 'income' ? 'Income' : 'Expense',
      date: data.date.slice(0, 10)
    }

    setTransactions(prev => [newTransaction, ...prev])

    setTitle('')
    setAmount('')
    setShowForm(false)
    setError('')

  } catch (error) {
    setError(error.message)
  }
}

  

  const deleteTransaction = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return

    try {
      const response = await fetch(`http://localhost:5000/api/transactions/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to delete transaction')
      }

      // Only update UI after successful backend deletion
      setTransactions(prev => prev.filter(item => item.id !== id))
      setError('')
    } catch (error) {
      setError(error.message)
    }
  }

const sendChatMessage = async (e) => {
  e.preventDefault()

  if (!chatInput.trim() || chatLoading) return

  const userMessage = chatInput.trim()

  setChatMessages(prev => [
    ...prev,
    { role: 'user', content: userMessage }
  ])

  setChatInput('')
  setChatLoading(true)

  try {
    const response = await fetch(
      'http://localhost:5000/api/ai/chat',
      {
        method: 'POST',
        headers: {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`
},
        body: JSON.stringify({
          message: userMessage
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'AI request failed')
    }

    setChatMessages(prev => [
      ...prev,
      { role: 'assistant', content: data.reply }
    ])

  } catch (error) {
    setChatMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        content: 'Sorry, I could not connect to the AI. Please try again.'
      }
    ])
  } finally {
    setChatLoading(false)
  }
}

  const formatDate = value =>
    new Date(value + 'T00:00:00').toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })

  const expenseIcons = {
    Food: '🍔',
    Shopping: '🛍️',
    Transport: '🚗',
    Bills: '💡',
    Entertainment: '🎬',
    Health: '💊',
    Education: '📚',
    Salary: '💼',
    Freelance: '💻',
    Other: '📌'
  }

  return (
    <div className="app-layout">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <span>Spend<span>Wise</span></span>
        </div>

        <div className="side-label">MENU</div>

        <nav>
          {[
            ['Dashboard', '▦'],
            ['Transactions', '↔'],
            ['Analytics', '◒'],
            ['Budget', '◷'],
            ['AI Assistant', '✦']
          ].map(([name, icon]) => (
            <button
              key={name}
              className={`nav-item ${activePage === name ? 'active' : ''}`}
              onClick={() => setActivePage(name)}
            >
              <span>{icon}</span> {name}
            </button>
          ))}
        </nav>

                <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon">✦</span>
            <h4>Smart Money Habits</h4>
            <p>Track your spending and stay in control of your finances.</p>
          </div>

          <button className="nav-item" onClick={onLogout}>
            <span>⎋</span> Logout
          </button>

          <div className="profile">
            <div className="avatar">SR</div>
            <div>
              <strong>{user?.name || 'My Account'}</strong>
              <small>Personal Finance</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-area">

        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>{activePage}</strong>
          </div>
          <div className="topbar-right">
            <span className="today-date">
              {new Date().toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </span>
            <div className="notification">♧</div>
            <div className="top-avatar">SR</div>
          </div>
        </header>

        <div className="dashboard-content">

          <section className="welcome-section">
            <div>
              <p className="eyebrow">YOUR FINANCIAL OVERVIEW</p>
              <h1>
                {activePage === 'Dashboard'
                  ? 'Welcome back! 👋'
                  : activePage}
              </h1>
              <p className="welcome-subtitle">
                Here's what's happening with your money today.
              </p>
            </div>

            <button className="primary-btn" onClick={() => setShowForm(true)}>
              <span>＋</span> Add Transaction
            </button>
          </section>

          {activePage !== 'Transactions' && activePage !== 'AI Assistant' && (
            <section className="summary-grid">

              <div className="stat-card balance-card">
                <div className="stat-top">
                  <span>Total Balance</span>
                  <div className="stat-icon purple">◈</div>
                </div>
                <h2>{money(balance)}</h2>
                <p className="stat-note">Your available balance</p>
                <div className="card-decoration">◈</div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Income</span>
                  <div className="stat-icon green">↗</div>
                </div>
                <h2>{money(income)}</h2>
                <p className="stat-note">Money received</p>
                <div className="stat-footer green-text">↑ Income</div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Expenses</span>
                  <div className="stat-icon red">↙</div>
                </div>
                <h2>{money(expenses)}</h2>
                <p className="stat-note">Money spent</p>
                <div className="stat-footer red-text">↓ Expenses</div>
              </div>

            </section>
          )}

          {(activePage === 'Dashboard' || activePage === 'Analytics') && (
            <section className="analytics-grid">

              <div className="panel spending-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Spending Breakdown</h3>
                    <p>Where your money goes</p>
                  </div>
                  <span className="panel-icon">◒</span>
                </div>

                {categoryTotals.length === 0 ? (
                  <p className="empty-message">No expenses recorded yet.</p>
                ) : (
                  <div className="category-list">
                    {categoryTotals.slice(0, 5).map((item, index) => (
                      <div className="category-row" key={item.name}>
                        <div className="category-info">
                          <span className="category-emoji">
                            {expenseIcons[item.name]}
                          </span>
                          <span>{item.name}</span>
                        </div>
                        <div className="category-progress">
                          <div className="progress-track">
                            <div
                              className={`progress-fill color-${index % 5}`}
                              style={{
                                width: `${expenses > 0 ? item.total / expenses * 100 : 0}%`
                              }}
                            />
                          </div>
                        </div>
                        <strong>{money(item.total)}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="panel budget-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Monthly Budget</h3>
                    <p>Keep your spending on track</p>
                  </div>
                  <span className="panel-icon">◷</span>
                </div>

                <div className="budget-circle" style={{
                  '--progress': `${budgetPercentage}%`
                }}>
                  <div className="circle-inner">
                    <strong>{Math.round(budgetPercentage)}%</strong>
                    <span>Used</span>
                  </div>
                </div>

                <div className="budget-details">
                  <div>
                    <span>Monthly limit</span>
                    <strong>{money(budget)}</strong>
                  </div>
                  <div>
                    <span>Spent</span>
                    <strong>{money(expenses)}</strong>
                  </div>
                  <div>
                    <span>Remaining</span>
                    <strong className={remainingBudget < 0 ? 'red-text' : 'green-text'}>
                      {money(remainingBudget)}
                    </strong>
                  </div>
                </div>

                <button
                  className="budget-edit"
                  onClick={() => {
                    const value = window.prompt('Enter your monthly budget in ₹:', budget)
                    if (value !== null && Number(value) > 0) {
                      setBudget(Number(value))
                    }
                  }}
                >
                  ✎ Edit Budget
                </button>
              </div>

            </section>
          )}

          {(activePage === 'Dashboard' || activePage === 'Transactions') && (
            <section className="panel transactions-panel">
              <div className="panel-heading transaction-heading">
                <div>
                  <h3>Recent Transactions</h3>
                  <p>Monitor your latest financial activity</p>
                </div>
                <button className="view-all" onClick={() => setActivePage('Transactions')}>
                  View all →
                </button>
              </div>

              <div className="transaction-controls">
                <input
                  type="text"
                  placeholder="⌕  Search transactions..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />

                <select value={filter} onChange={e => setFilter(e.target.value)}>
                  <option value="All">All Transactions</option>
                  <option value="Income">Income</option>
                  <option value="Expense">Expenses</option>
                </select>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>TRANSACTION</th>
                      <th>CATEGORY</th>
                      <th>DATE</th>
                      <th>AMOUNT</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="empty-message">
                          No transactions found.
                        </td>
                      </tr>
                    ) : (
                      (activePage === 'Dashboard'
                        ? filteredTransactions.slice(0, 5)
                        : filteredTransactions
                      ).map(item => (
                        <tr key={item.id}>
                          <td>
                            <div className="transaction-name">
                              <div className="transaction-icon">
                                {expenseIcons[item.category] || '📌'}
                              </div>
                              <strong>{item.title}</strong>
                            </div>
                          </td>
                          <td><span className="category-badge">{item.category}</span></td>
                          <td>{formatDate(item.date)}</td>
                          <td className={item.type === 'Income' ? 'green-text amount' : 'red-text amount'}>
                            {item.type === 'Income' ? '+' : '-'}{money(item.amount)}
                          </td>
                          <td>
                            <button
                              className="delete-btn"
                              onClick={() => deleteTransaction(item.id)}
                              title="Delete transaction"
                            >
                              🗑
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activePage === 'Budget' && (
            <section className="panel budget-page-panel">
              <h3>Your Monthly Budget</h3>
              <p>Set your spending limit and monitor your expenses.</p>
              <h2>{money(budget)}</h2>
              <p>Current spending: {money(expenses)}</p>
              <div className="large-progress">
                <div style={{ width: `${budgetPercentage}%` }} />
              </div>
              <h3 className={remainingBudget < 0 ? 'red-text' : 'green-text'}>
                {money(remainingBudget)} remaining
              </h3>
              <button className="primary-btn" onClick={() => {
                const value = window.prompt('Enter monthly budget:', budget)
                if (value !== null && Number(value) > 0) setBudget(Number(value))
              }}>
                ✎ Update Budget
              </button>
            </section>
          )}
{activePage === 'AI Assistant' && (
  <section className="panel chat-panel">
    <div className="panel-heading">
      <div>
        <h3>AI Assistant</h3>
        <p>Ask about your income, expenses and savings</p>
      </div>
      <span className="panel-icon">✦</span>
    </div>

    <div className="chat-messages">
      {chatMessages.map((msg, index) => (
        <div key={index} className={`chat-bubble ${msg.role}`}>
          {msg.content}
        </div>
      ))}
      {chatLoading && <div className="chat-bubble assistant">Thinking...</div>}
    </div>

    <form className="chat-form" onSubmit={sendChatMessage}>
      <input
        type="text"
        placeholder="e.g. How much did I spend on food?"
        value={chatInput}
        onChange={e => setChatInput(e.target.value)}
        disabled={chatLoading}
      />
      <button className="primary-btn" type="submit" disabled={chatLoading}>
        Send
      </button>
    </form>
  </section>
)}
          <footer className="footer">
            <span>© 2026 SpendWise. All rights reserved.</span>
            <span>Made with ♥ for smarter money management.</span>
          </footer>

        </div>
      </main>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>Add Transaction</h2>
                <p>Enter your transaction details below.</p>
              </div>
              <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>

            <form onSubmit={addTransaction}>
              <label>Transaction Type</label>
              <div className="type-toggle">
                <button
                  type="button"
                  className={type === 'Expense' ? 'selected expense-selected' : ''}
                  onClick={() => {
                    setType('Expense')
                    setCategory('Food')
                  }}
                >
                  − Expense
                </button>
                <button
                  type="button"
                  className={type === 'Income' ? 'selected income-selected' : ''}
                  onClick={() => {
                    setType('Income')
                    setCategory('Salary')
                  }}
                >
                  + Income
                </button>
              </div>

              <label>Transaction Title</label>
              <input
                type="text"
                placeholder="e.g. Grocery shopping"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />

              <label>Amount (₹)</label>
              <input
                type="number"
                min="1"
                placeholder="Enter amount"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
              />

              <label>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}>
                {categories
                  .filter(cat => type === 'Income'
                    ? ['Salary', 'Freelance', 'Other'].includes(cat)
                    : !['Salary', 'Freelance'].includes(cat))
                  .map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>

              <label>Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
              />

              <button className="primary-btn submit-btn" type="submit">
                Save Transaction →
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('spendwise-token'))
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('spendwise-user') || 'null')
  )

  const handleAuth = (newToken, newUser) => {
    localStorage.setItem('spendwise-token', newToken)
    localStorage.setItem('spendwise-user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
  }

  const handleLogout = () => {
    localStorage.removeItem('spendwise-token')
    localStorage.removeItem('spendwise-user')
    setToken(null)
    setUser(null)
  }

  if (!token) return <Auth onAuth={handleAuth} />

  return <Dashboard token={token} user={user} onLogout={handleLogout} />
}

export default App
