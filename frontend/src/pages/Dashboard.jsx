import React, { useState, useEffect } from 'react'
import { expensesAPI } from '../services/api'
import ExpenseChart from '../components/ExpenseChart'
import { formatCurrency } from '../utils/formatCurrency'

const Dashboard = () => {
  const [expenses, setExpenses] = useState([])
  const [summary, setSummary] = useState([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  })

  const categories = ['Food', 'Transport', 'Entertainment', 'Utilities', 'Shopping', 'Healthcare', 'Other']

  useEffect(() => {
    fetchExpenses()
    fetchMonthlySummary()
  }, [])

  const fetchExpenses = async () => {
    try {
      const response = await expensesAPI.getExpenses()
      setExpenses(response.data)
    } catch (error) {
      console.error('Error fetching expenses:', error)
    }
  }

  const fetchMonthlySummary = async () => {
    try {
      const now = new Date()
      const response = await expensesAPI.getMonthlySummary(now.getFullYear(), now.getMonth() + 1)
      setSummary(response.data)
    } catch (error) {
      console.error('Error fetching summary:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await expensesAPI.createExpense({
        ...formData,
        amount: parseFloat(formData.amount)
      })
      setFormData({
        amount: '',
        category: '',
        description: '',
        date: new Date().toISOString().split('T')[0]
      })
      fetchExpenses()
      fetchMonthlySummary()
    } catch (error) {
      console.error('Error adding expense:', error)
      alert('Error adding expense')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await expensesAPI.deleteExpense(id)
        fetchExpenses()
        fetchMonthlySummary()
      } catch (error) {
        console.error('Error deleting expense:', error)
        alert('Error deleting expense')
      }
    }
  }

  const totalExpenses = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0)

  return (
    <div style={{ padding: '20px' }}>
      <h1>Expense Dashboard</h1>
      
      <div style={{ marginBottom: '20px', padding: '10px', background: '#f0f0f0' }}>
        <h2>Total Spent: {formatCurrency(totalExpenses)}</h2>
      </div>

      {/* Add Expense Form */}
      <div style={{ background: 'white', padding: '20px', marginBottom: '20px', borderRadius: '8px' }}>
        <h2>Add New Expense</h2>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '10px', maxWidth: '400px' }}>
          <div>
            <label>Amount ($): </label>
            <input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
              style={{ width: '100%', padding: '8px' }}
            />
          </div>

          <div>
            <label>Category: </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              required
              style={{ width: '100%', padding: '8px' }}
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label>Description: </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              style={{ width: '100%', padding: '8px' }}
            />
          </div>

          <div>
            <label>Date: </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
              style={{ width: '100%', padding: '8px' }}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{ 
              padding: '10px', 
              background: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px' 
            }}
          >
            {loading ? 'Adding...' : 'Add Expense'}
          </button>
        </form>
      </div>

      {/* Chart Section */}
      <div style={{ background: 'white', padding: '20px', marginBottom: '20px', borderRadius: '8px' }}>
        <ExpenseChart data={summary} />
      </div>

      {/* Expenses List */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '8px' }}>
        <h2>Recent Expenses</h2>
        {expenses.length === 0 ? (
          <p>No expenses recorded yet.</p>
        ) : (
          <div>
            {expenses.map(expense => (
              <div key={expense.id} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '10px',
                borderBottom: '1px solid #eee'
              }}>
                <div>
                  <span style={{ 
                    background: '#007bff', 
                    color: 'white', 
                    padding: '2px 8px', 
                    borderRadius: '12px',
                    fontSize: '12px',
                    marginRight: '10px'
                  }}>
                    {expense.category}
                  </span>
                  <span>{expense.description}</span>
                  <span style={{ color: '#666', marginLeft: '10px' }}>
                    {new Date(expense.date).toLocaleDateString()}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontWeight: 'bold', color: '#e74c3c' }}>
                    {formatCurrency(expense.amount)}
                  </span>
                  <button 
                    onClick={() => handleDelete(expense.id)}
                    style={{ 
                      background: '#e74c3c', 
                      color: 'white', 
                      border: 'none', 
                      padding: '5px 10px', 
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard