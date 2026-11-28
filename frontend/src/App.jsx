
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const hotelsPerPage = 6

  useEffect(() => {
    fetch('http://localhost:5000/api/hotels')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to fetch hotels')
        }
        return response.json()
      })
      .then((data) => {
        setHotels(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  // Search and price filter
  const filteredHotels = hotels.filter((hotel) => {
    const matchesSearch = hotel.title
      .toLowerCase()
      .includes(search.toLowerCase())

    const price = Number(hotel.price)

    const matchesMin = minPrice === '' || price >= Number(minPrice)
    const matchesMax = maxPrice === '' || price <= Number(maxPrice)

    return matchesSearch && matchesMin && matchesMax
  })

  // Pagination
  const totalPages = Math.ceil(filteredHotels.length / hotelsPerPage)

  const startIndex = (currentPage - 1) * hotelsPerPage

  const currentHotels = filteredHotels.slice(
    startIndex,
    startIndex + hotelsPerPage
  )

  const resetPage = () => setCurrentPage(1)

  return (
    <div className="app">

      <header className="header">
        <h1>Hotel Management</h1>
        <p>Find your perfect stay</p>
      </header>

      <main className="container">

        <h2>Our Hotels</h2>

        {/* Search and Price Filter */}
        <div className="filter-section">

          <input
            type="text"
            placeholder="Search hotel by name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              resetPage()
            }}
          />

          <input
            type="number"
            placeholder="Minimum Price"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value)
              resetPage()
            }}
          />

          <input
            type="number"
            placeholder="Maximum Price"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value)
              resetPage()
            }}
          />

          <button
            className="clear-btn"
            onClick={() => {
              setSearch('')
              setMinPrice('')
              setMaxPrice('')
              resetPage()
            }}
          >
            Clear Filters
          </button>

        </div>

        {loading && <p>Loading hotels...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && (
          <>
            <p className="result-count">
              Showing {filteredHotels.length} hotels
            </p>

            <div className="hotel-grid">

              {currentHotels.map((hotel) => (
                <div className="hotel-card" key={hotel.id}>

                  <img
                    src={`http://localhost:5000${hotel.image}`}
                    alt={hotel.title}
                    className="hotel-image"
                  />

                  <div className="hotel-info">

                    <h3>{hotel.title}</h3>

                    <p>{hotel.description}</p>

                    <div className="hotel-details">

                      <span>
                        ₹{Number(hotel.price).toLocaleString('en-IN')}
                      </span>

                      <button type="button">
                        View Details
                      </button>

                    </div>
                  </div>
                </div>
              ))}

            </div>

            {filteredHotels.length === 0 && (
              <p className="no-results">
                No hotels found!
              </p>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">

                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  Previous
                </button>

                <span>
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  Next
                </button>

              </div>
            )}

          </>
        )}

      </main>
    </div>
  )
}

export default App
