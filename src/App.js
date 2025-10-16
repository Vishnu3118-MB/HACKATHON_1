import React, { useState, useEffect } from 'react';
import { MapPin, Star, Search, Plus, Trash2, LogOut, ShoppingCart, CheckCircle, Eye, EyeOff, BarChart3, Zap } from 'lucide-react';

const LocalFoodMarketplace = () => {
  const [screen, setScreen] = useState('login');
  const [userType, setUserType] = useState(null);
  const [currentView, setCurrentView] = useState('home');
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
  const [users, setUsers] = useState([
    { id: 1, email: 'farmer1@local.com', password: 'pass123', name: 'Farmer One', type: 'farmer' },
    { id: 2, email: 'buyer1@local.com', password: 'pass123', name: 'Buyer One', type: 'buyer' }
  ]);
  const [currentUser, setCurrentUser] = useState(null);
  const [buyerCurrentLocation, setBuyerCurrentLocation] = useState({ lat: 28.6300, lng: 77.2100 });

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const [farmers, setFarmers] = useState([
    {
      id: 1,
      userId: 1,
      name: 'Green Valley Farm',
      location: { lat: 28.6139, lng: 77.2090 },
      deliveryRadius: 8,
      products: [
        { id: 1, name: 'Organic Tomatoes', price: 120, quantity: 50, unit: 'kg', availability: ['Mon', 'Wed', 'Fri', 'Sat', 'Sun'], sold: 45, revenue: 5400 },
        { id: 2, name: 'Fresh Lettuce', price: 80, quantity: 30, unit: 'bundle', availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], sold: 28, revenue: 2240 }
      ],
      rating: 4.8,
      reviews: 124,
      bio: 'Sustainable farming since 2015'
    },
    {
      id: 2,
      userId: 2,
      name: 'Sunset Orchards',
      location: { lat: 28.6300, lng: 77.2200 },
      deliveryRadius: 10,
      products: [
        { id: 3, name: 'Fresh Apples', price: 150, quantity: 100, unit: 'kg', availability: ['Daily'], sold: 52, revenue: 7800 },
        { id: 4, name: 'Organic Carrots', price: 60, quantity: 75, unit: 'kg', availability: ['Daily'], sold: 38, revenue: 2280 }
      ],
      rating: 4.6,
      reviews: 89,
      bio: 'Family farm for 3 generations'
    }
  ]);

  const [currentFarmer, setCurrentFarmer] = useState(farmers[0]);
  const [buyerCart, setBuyerCart] = useState([]);
  const [buyerOrders, setBuyerOrders] = useState([
    {
      id: 101,
      farmerId: 1,
      farmerName: 'Green Valley Farm',
      items: [{ id: 1, name: 'Organic Tomatoes', price: 120, quantity: 2, unit: 'kg' }],
      total: 240,
      timestamp: new Date(Date.now() - 86400000).toLocaleString(),
      status: 'Delivered',
      buyerLocation: { lat: 28.6300, lng: 77.2100 },
      rating: 5,
      comment: 'Fresh and high quality!'
    }
  ]);
  const [farmerOrders, setFarmerOrders] = useState([
    {
      id: 101,
      farmerId: 1,
      buyerName: 'Buyer One',
      items: [{ id: 1, name: 'Organic Tomatoes', price: 120, quantity: 2, unit: 'kg' }],
      total: 240,
      timestamp: new Date(Date.now() - 86400000).toLocaleString(),
      status: 'Delivered',
      buyerLocation: { lat: 28.6300, lng: 77.2100 },
      deliveryDistance: 2.5,
      rating: 5,
      comment: 'Fresh and high quality!'
    }
  ]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRadius, setFilterRadius] = useState(10);
  const [showNewProductForm, setShowNewProductForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [selectedOrderForReview, setSelectedOrderForReview] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [newProductForm, setNewProductForm] = useState({ name: '', price: '', quantity: '', unit: 'kg', availability: [] });

  useEffect(() => {
    if (userType === 'buyer' && screen === 'dashboard') {
      const interval = setInterval(() => {
        setBuyerCurrentLocation(prev => ({
          lat: prev.lat + (Math.random() - 0.5) * 0.0001,
          lng: prev.lng + (Math.random() - 0.5) * 0.0001
        }));
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [userType, screen]);

  const calculateDistance = (loc1, loc2) => {
    const R = 6371;
    const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
    const dLng = (loc2.lng - loc1.lng) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10;
  };

  const handleLogin = () => {
    const user = users.find(u => u.email === authForm.email && u.password === authForm.password);
    if (user) {
      setCurrentUser(user);
      setUserType(user.type);
      if (user.type === 'farmer') {
        setCurrentFarmer(farmers.find(f => f.userId === user.id) || farmers[0]);
      }
      setScreen('dashboard');
    } else {
      alert('Invalid credentials');
    }
  };

  const handleSignup = () => {
    if (!authForm.email || !authForm.password || !authForm.name || !userType) {
      alert('Please fill all fields');
      return;
    }
    const newUser = { id: users.length + 1, email: authForm.email, password: authForm.password, name: authForm.name, type: userType };
    setUsers([...users, newUser]);
    alert('Signup successful! Please login');
    setIsLoginMode(true);
    setAuthForm({ email: '', password: '', name: '' });
  };

  const handleAddToCart = (product, farmer) => {
    setBuyerCart([...buyerCart, {
      productId: product.id,
      farmerId: farmer.id,
      farmerName: farmer.name,
      name: product.name,
      price: product.price,
      unit: product.unit,
      quantity: 1
    }]);
  };

  const handleRemoveFromCart = (index) => {
    setBuyerCart(buyerCart.filter((_, i) => i !== index));
  };

  const handleCheckout = () => {
    if (buyerCart.length === 0) {
      alert('Cart is empty');
      return;
    }
    const total = buyerCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const newBuyerOrder = {
      id: buyerOrders.length + 101,
      farmerId: buyerCart[0].farmerId,
      farmerName: buyerCart[0].farmerName,
      items: buyerCart,
      total: total,
      timestamp: new Date().toLocaleString(),
      status: 'Pending Confirmation',
      buyerLocation: buyerCurrentLocation,
      rating: 0,
      comment: ''
    };
    setBuyerOrders([...buyerOrders, newBuyerOrder]);
    
    const newFarmerOrder = {
      id: farmerOrders.length + 101,
      farmerId: buyerCart[0].farmerId,
      buyerName: currentUser.name,
      items: buyerCart,
      total: total,
      timestamp: new Date().toLocaleString(),
      status: 'New Order',
      buyerLocation: buyerCurrentLocation,
      deliveryDistance: calculateDistance(farmers.find(f => f.id === buyerCart[0].farmerId).location, buyerCurrentLocation),
      rating: 0,
      comment: ''
    };
    setFarmerOrders([...farmerOrders, newFarmerOrder]);
    setBuyerCart([]);
    alert('Order placed successfully!');
  };

  const handleAddReview = (orderId, isBuyer) => {
    if (isBuyer) {
      setBuyerOrders(buyerOrders.map(order => order.id === orderId ? { ...order, rating: reviewForm.rating, comment: reviewForm.comment } : order));
    } else {
      setFarmerOrders(farmerOrders.map(order => order.id === orderId ? { ...order, rating: reviewForm.rating, comment: reviewForm.comment } : order));
    }
    setShowReviewForm(false);
    setReviewForm({ rating: 5, comment: '' });
    alert('Review submitted!');
  };

  const handleAddProduct = () => {
    if (!newProductForm.name || !newProductForm.price || !newProductForm.quantity || newProductForm.availability.length === 0) {
      alert('Please fill all fields');
      return;
    }
    const newProduct = {
      id: Math.max(...currentFarmer.products.map(p => p.id), 0) + 1,
      name: newProductForm.name,
      price: parseFloat(newProductForm.price),
      quantity: parseInt(newProductForm.quantity),
      unit: newProductForm.unit,
      availability: newProductForm.availability,
      sold: 0,
      revenue: 0
    };
    setCurrentFarmer({ ...currentFarmer, products: [...currentFarmer.products, newProduct] });
    setNewProductForm({ name: '', price: '', quantity: '', unit: 'kg', availability: [] });
    setShowNewProductForm(false);
    alert('Product added!');
  };

  const toggleAvailability = (day) => {
    setNewProductForm(prev => ({
      ...prev,
      availability: prev.availability.includes(day) ? prev.availability.filter(d => d !== day) : [...prev.availability, day]
    }));
  };

  const updateProductQuantity = (productId, newQuantity) => {
    const updatedProducts = currentFarmer.products.map(p => p.id === productId ? { ...p, quantity: Math.max(0, newQuantity) } : p);
    setCurrentFarmer({ ...currentFarmer, products: updatedProducts });
  };

  const deleteProduct = (productId) => {
    const updatedProducts = currentFarmer.products.filter(p => p.id !== productId);
    setCurrentFarmer({ ...currentFarmer, products: updatedProducts });
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setFarmerOrders(farmerOrders.map(order => order.id === orderId ? { ...order, status: newStatus } : order));
  };

  const MapVisualization = ({ farmLocation, buyerLocation, deliveryRadius }) => {
    const distance = calculateDistance(farmLocation, buyerLocation);
    return (
      <div className="w-full h-64 bg-gradient-to-br from-blue-100 to-green-100 rounded-lg border-2 border-gray-400 relative overflow-hidden flex items-center justify-center">
        <svg className="w-full h-full" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet">
          <defs>
            <radialGradient id="zone" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="300" cy="150" r={Math.min(120, deliveryRadius * 15)} fill="url(#zone)" stroke="#10b981" strokeWidth="2" strokeDasharray="5,5" />
          <line x1="300" y1="150" x2="400" y2="200" stroke="#3b82f6" strokeWidth="2" strokeDasharray="5,5" />
          <circle cx="300" cy="150" r="10" fill="#059669" />
          <circle cx="400" cy="200" r="10" fill="#2563eb" />
          <text x="330" y="170" fontSize="12" fill="#1f2937" fontWeight="bold">{distance.toFixed(1)} km</text>
        </svg>
      </div>
    );
  };

  if (screen === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-lg shadow-2xl p-8 border-4 border-green-200">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">🌱</div>
              <h1 className="text-4xl font-bold text-green-700">LocalFood</h1>
              <p className="text-gray-600 mt-3 text-lg">Community Marketplace</p>
              <p className="text-gray-500 text-sm mt-2">Direct Farm to Table</p>
            </div>
            <div className="mb-6">
              <div className="flex gap-2 mb-6">
                <button onClick={() => { setIsLoginMode(true); setUserType(null); }} className={`flex-1 py-2 rounded font-bold transition ${isLoginMode ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-800'}`}>Login</button>
                <button onClick={() => { setIsLoginMode(false); setUserType(null); }} className={`flex-1 py-2 rounded font-bold transition ${!isLoginMode ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-800'}`}>Sign Up</button>
              </div>
              {!isLoginMode && (
                <div className="mb-4">
                  <label className="block text-sm font-bold text-gray-700 mb-2">User Type</label>
                  <div className="flex gap-2">
                    <button onClick={() => setUserType('farmer')} className={`flex-1 py-2 rounded font-bold transition ${userType === 'farmer' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>🌾 Farmer</button>
                    <button onClick={() => setUserType('buyer')} className={`flex-1 py-2 rounded font-bold transition ${userType === 'buyer' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>🛒 Buyer</button>
                  </div>
                </div>
              )}
              <div className="space-y-3">
                <input type="email" placeholder="Email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} className="w-full border-2 border-gray-300 rounded-lg p-2" />
                {!isLoginMode && <input type="text" placeholder="Full Name" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} className="w-full border-2 border-gray-300 rounded-lg p-2" />}
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} className="w-full border-2 border-gray-300 rounded-lg p-2" />
                  <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2 text-gray-600">{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}</button>
                </div>
              </div>
              <button onClick={isLoginMode ? handleLogin : handleSignup} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg mt-4">{isLoginMode ? 'Login' : 'Create Account'}</button>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg text-xs text-blue-800 space-y-1">
              <p className="font-bold">Demo Credentials:</p>
              <p>Farmer: farmer1@local.com / pass123</p>
              <p>Buyer: buyer1@local.com / pass123</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (userType === 'buyer' && screen === 'dashboard') {
    const nearbyFarmers = farmers.filter(f => calculateDistance(f.location, buyerCurrentLocation) <= filterRadius);
    const allProducts = nearbyFarmers.flatMap(f => f.products.map(p => ({ ...p, farmerName: f.name, farmerId: f.id, distance: calculateDistance(f.location, buyerCurrentLocation) })));
    const filteredProducts = allProducts.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-gradient-to-r from-blue-700 to-blue-600 text-white p-4 shadow-lg sticky top-0 z-50">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <span className="text-3xl">🛒</span>
              <span className="font-bold text-xl">BuyerHub</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-gray-400" />
                <input type="text" placeholder="Search products..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 rounded-lg text-gray-800 w-64" />
              </div>
              <button onClick={() => setCurrentView('cart')} className="relative hover:bg-blue-700 px-3 py-2 rounded flex items-center gap-2">
                <ShoppingCart size={20} />
                {buyerCart.length > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">{buyerCart.length}</span>}
              </button>
              <button onClick={() => setCurrentView('orders')} className="hover:bg-blue-700 px-3 py-2 rounded">Orders</button>
              <button onClick={() => setCurrentView('map')} className="hover:bg-blue-700 px-3 py-2 rounded flex items-center gap-1"><MapPin size={16} /> Map</button>
              <button onClick={() => { setScreen('login'); setUserType(null); setCurrentUser(null); }} className="hover:text-blue-100"><LogOut size={20} /></button>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto p-4 md:p-8">
          {currentView === 'home' && (
            <div>
              <h1 className="text-4xl font-bold text-blue-700 mb-4">Fresh From Local Farms</h1>
              <div className="bg-white p-6 rounded-lg shadow-lg mb-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Your Location (Real-time GPS)</label>
                    <p className="text-sm text-gray-600 font-mono flex items-center gap-2"><Zap size={16} className="text-yellow-500" />{buyerCurrentLocation.lat.toFixed(4)}°N, {buyerCurrentLocation.lng.toFixed(4)}°E</p>
                  </div>
                  <div><p className="text-sm text-gray-700 font-bold">Delivery Radius</p><p className="text-2xl font-bold text-blue-600">{filterRadius} km</p></div>
                </div>
                <input type="range" min="1" max="20" value={filterRadius} onChange={(e) => setFilterRadius(parseInt(e.target.value))} className="w-full" />
              </div>
              <div className="grid md:grid-cols-3 gap-4 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500"><p className="text-gray-600 text-sm">Available Farms</p><p className="text-3xl font-bold text-blue-600">{nearbyFarmers.length}</p></div>
                <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500"><p className="text-gray-600 text-sm">Products</p><p className="text-3xl font-bold text-green-600">{filteredProducts.length}</p></div>
                <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-orange-500"><p className="text-gray-600 text-sm">Cart Items</p><p className="text-3xl font-bold text-orange-600">{buyerCart.length}</p></div>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Featured Farms</h2>
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                {nearbyFarmers.map(farm => (
                  <div key={farm.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
                    <div className="bg-gradient-to-r from-green-400 to-green-600 h-24 flex items-center justify-center"><span className="text-5xl">🌾</span></div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{farm.name}</h3>
                      <div className="flex items-center gap-1 mb-3"><Star size={16} className="text-yellow-400 fill-yellow-400" /><span className="font-bold text-gray-800">{farm.rating}</span><span className="text-sm text-gray-600">({farm.reviews})</span></div>
                      <p className="text-sm text-gray-600 mb-2">{farm.bio}</p>
                      <div className="flex gap-2 text-xs text-gray-600 mb-4"><span>📍 {calculateDistance(farm.location, buyerCurrentLocation).toFixed(1)} km</span><span>📦 {farm.products.length}</span></div>
                      <button onClick={() => setCurrentView('map')} className="w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm font-bold">View Map</button>
                    </div>
                  </div>
                ))}
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Browse Products</h2>
              <div className="grid md:grid-cols-4 gap-4">
                {filteredProducts.map((product, idx) => (
                  <div key={idx} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
                    <div className="bg-gradient-to-r from-green-300 to-green-500 h-32 flex items-center justify-center"><span className="text-5xl">🥬</span></div>
                    <div className="p-4">
                      <h3 className="font-bold text-gray-800 mb-1">{product.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">{product.farmerName}</p>
                      <p className="text-lg font-bold text-green-600 mb-2">₹{product.price}/{product.unit}</p>
                      <p className="text-xs text-gray-600 mb-3">Stock: {product.quantity}</p>
                      <button onClick={() => handleAddToCart(product, { id: product.farmerId, name: product.farmerName })} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded">Add to Cart</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentView === 'map' && (
            <div>
              <h1 className="text-4xl font-bold text-blue-700 mb-8">Real-time Farm Locator</h1>
              <div className="space-y-6">
                {farmers.map(farm => {
                  const distance = calculateDistance(farm.location, buyerCurrentLocation);
                  const isInZone = distance <= farm.deliveryRadius;
                  return (
                    <div key={farm.id} className="bg-white rounded-lg shadow-lg p-6">
                      <div className="grid md:grid-cols-3 gap-6">
                        <div>
                          <h3 className="text-xl font-bold text-gray-800 mb-4">{farm.name}</h3>
                          <div className="space-y-2 text-sm">
                            <p><strong>Location:</strong> {farm.location.lat.toFixed(4)}°N, {farm.location.lng.toFixed(4)}°E</p>
                            <p><strong>Distance:</strong> <span className={`font-bold ${isInZone ? 'text-green-600' : 'text-red-600'}`}>{distance.toFixed(1)} km</span></p>
                            <p><strong>Delivery Radius:</strong> {farm.deliveryRadius} km</p>
                            <p className={`font-bold px-3 py-1 rounded w-fit ${isInZone ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{isInZone ? '✓ In Zone' : '✗ Out of Range'}</p>
                          </div>
                        </div>
                        <div className="md:col-span-2">
                          <MapVisualization farmLocation={farm.location} buyerLocation={buyerCurrentLocation} deliveryRadius={farm.deliveryRadius} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {currentView === 'cart' && (
            <div>
              <h1 className="text-4xl font-bold text-blue-700 mb-8">Shopping Cart</h1>
              {buyerCart.length === 0 ? (
                <div className="bg-white p-12 rounded-lg shadow-lg text-center">
                  <ShoppingCart size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600 text-lg">Cart is empty</p>
                  <button onClick={() => setCurrentView('home')} className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold">Continue Shopping</button>
                </div>
              ) : (
                <div className="grid md:grid-cols-3 gap-8">
                  <div className="md:col-span-2 space-y-4">
                    {buyerCart.map((item, idx) => (
                      <div key={idx} className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-xl font-bold text-gray-800">{item.name}</h3>
                            <p className="text-gray-600">{item.farmerName}</p>
                            <p className="text-lg font-bold text-green-600 mt-2">₹{item.price} per {item.unit}</p>
                          </div>
                          <button onClick={() => handleRemoveFromCart(idx)} className="bg-red-600 hover:bg-red-700 text-white p-2 rounded"><Trash2 size={20} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-white p-6 rounded-lg shadow-lg h-fit">
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">Order Summary</h3>
                    <div className="space-y-3 mb-6 pb-6 border-b-2">
                      <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span className="font-bold">₹{buyerCart.reduce((sum, item) => sum + item.price * item.quantity, 0).toLocaleString('en-IN')}</span></div>
                      <div className="flex justify-between"><span className="text-gray-600">Delivery</span><span className="font-bold">₹0</span></div>
                    </div>
                    <div className="flex justify-between mb-6 text-xl"><span className="font-bold">Total</span><span className="font-bold text-green-600">₹{buyerCart.reduce((sum, item) => sum + item.price * item.quantity, 0).toLocaleString('en-IN')}</span></div>
                    <button onClick={handleCheckout} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg text-lg">Place Order</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentView === 'orders' && (
            <div>
              <h1 className="text-4xl font-bold text-blue-700 mb-8">My Orders & Reviews</h1>
              {buyerOrders.length === 0 ? (
                <div className="bg-white p-12 rounded-lg shadow-lg text-center"><CheckCircle size={48} className="mx-auto text-gray-400 mb-4" /><p className="text-gray-600 text-lg">No orders</p></div>
              ) : (
                <div className="space-y-4">
                  {buyerOrders.map(order => (
                    <div key={order.id} className="bg-white p-6 rounded-lg shadow-lg">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-800">Order #{order.id}</h3>
                          <p className="text-sm text-gray-600">{order.timestamp}</p>
                          <p className="text-sm text-gray-600 mt-2">From: <strong>{order.farmerName}</strong></p>
                        </div>
                        <span className={`px-4 py-2 rounded-lg font-bold ${order.status === 'Pending Confirmation' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>{order.status}</span>
                      </div>
                      <div className="mb-4 pb-4 border-b">
                        {order.items.map((item, idx) => (
                          <p key={idx} className="text-gray-600 text-sm">{item.name} ({item.quantity} {item.unit}) - ₹{item.price * item.quantity}</p>
                        ))}
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="text-xl font-bold text-green-600">Total: ₹{order.total}</div>
                        {order.rating === 0 && order.status === 'Delivered' && (
                          <button onClick={() => { setSelectedOrderForReview(order.id); setShowReviewForm(true); }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2"><Star size={16} /> Review</button>
                        )}
                        {order.rating > 0 && (
                          <div className="flex items-center gap-2">
                            <div className="flex gap-1">{[...Array(5)].map((_, i) => (<Star key={i} size={16} className={i < order.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} />))}</div>
                            <span className="text-sm text-gray-600">"{order.comment}"</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {showReviewForm && selectedOrderForReview && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <div className="bg-white rounded-lg p-8 max-w-md w-full">
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">Leave a Review</h3>
                    <div className="mb-4">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Rating</label>
                      <div className="flex gap-2">{[1, 2, 3, 4, 5].map(star => (<button key={star} onClick={() => setReviewForm({ ...reviewForm, rating: star })} className="text-3xl"><Star size={32} className={star <= reviewForm.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} /></button>))}</div>
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Comment</label>
                      <textarea value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} className="w-full border-2 border-gray-300 rounded-lg p-2" rows="4" placeholder="Share your experience..." />
                    </div>
                    <div className="flex gap-4">
                      <button onClick={() => handleAddReview(selectedOrderForReview, true)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-bold">Submit</button>
                      <button onClick={() => setShowReviewForm(false)} className="flex-1 bg-gray-400 hover:bg-gray-500 text-white py-2 rounded-lg font-bold">Cancel</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (userType === 'farmer' && screen === 'dashboard') {
    const farmerReceiveOrders = farmerOrders.filter(order => order.farmerId === currentFarmer.id);

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-gradient-to-r from-green-700 to-green-600 text-white p-4 shadow-lg sticky top-0 z-50">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center space-x-2"><span className="text-3xl">🌾</span><span className="font-bold text-xl">FarmerDash</span></div>
            <div className="flex space-x-4 text-sm">
              <button onClick={() => setCurrentView('home')} className={`hover:bg-green-600 px-3 py-2 rounded ${currentView === 'home' ? 'bg-green-600' : ''}`}>Dashboard</button>
              <button onClick={() => setCurrentView('inventory')} className={`hover:bg-green-600 px-3 py-2 rounded ${currentView === 'inventory' ? 'bg-green-600' : ''}`}>Inventory</button>
              <button onClick={() => setCurrentView('orders')} className={`hover:bg-green-600 px-3 py-2 rounded ${currentView === 'orders' ? 'bg-green-600' : ''}`}>Orders ({farmerReceiveOrders.length})</button>
              <button onClick={() => setCurrentView('map')} className={`hover:bg-green-600 px-3 py-2 rounded ${currentView === 'map' ? 'bg-green-600' : ''}`}>Map</button>
              <button onClick={() => setCurrentView('sales')} className={`hover:bg-green-600 px-3 py-2 rounded ${currentView === 'sales' ? 'bg-green-600' : ''}`}>Analytics</button>
            </div>
            <button onClick={() => { setScreen('login'); setUserType(null); setCurrentUser(null); }} className="hover:text-green-100"><LogOut size={20} /></button>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto p-4 md:p-8">
          {currentView === 'home' && (
            <div>
              <h1 className="text-4xl font-bold mb-8 text-green-700">Dashboard</h1>
              <div className="grid md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500"><p className="text-gray-600 text-sm">Products</p><p className="text-3xl font-bold text-green-600">{currentFarmer.products.length}</p></div>
                <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500"><p className="text-gray-600 text-sm">Orders</p><p className="text-3xl font-bold text-blue-600">{farmerReceiveOrders.length}</p></div>
                <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-500"><p className="text-gray-600 text-sm">Revenue</p><p className="text-3xl font-bold text-purple-600">₹{currentFarmer.products.reduce((sum, p) => sum + p.revenue, 0).toLocaleString('en-IN')}</p></div>
                <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-orange-500"><p className="text-gray-600 text-sm">Radius</p><p className="text-3xl font-bold text-orange-600">{currentFarmer.deliveryRadius} km</p></div>
              </div>
            </div>
          )}

          {currentView === 'inventory' && (
            <div>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-bold text-green-700">Inventory</h1>
                <button onClick={() => setShowNewProductForm(true)} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-bold flex items-center space-x-2"><Plus size={20} /><span>Add Product</span></button>
              </div>

              {showNewProductForm && (
                <div className="bg-white p-6 rounded-lg shadow-lg mb-8 border-2 border-green-500">
                  <h3 className="text-xl font-bold mb-4">Add New Product</h3>
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <input type="text" placeholder="Product Name" value={newProductForm.name} onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })} className="border-2 border-gray-300 rounded-lg p-2" />
                    <input type="number" placeholder="Price (₹)" value={newProductForm.price} onChange={(e) => setNewProductForm({ ...newProductForm, price: e.target.value })} className="border-2 border-gray-300 rounded-lg p-2" />
                    <input type="number" placeholder="Quantity" value={newProductForm.quantity} onChange={(e) => setNewProductForm({ ...newProductForm, quantity: e.target.value })} className="border-2 border-gray-300 rounded-lg p-2" />
                    <select value={newProductForm.unit} onChange={(e) => setNewProductForm({ ...newProductForm, unit: e.target.value })} className="border-2 border-gray-300 rounded-lg p-2"><option>kg</option><option>bundle</option><option>piece</option><option>liter</option><option>dozen</option></select>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-bold text-gray-700 mb-3">Availability</label>
                    <div className="grid grid-cols-7 gap-2">{daysOfWeek.map(day => (<button key={day} onClick={() => toggleAvailability(day)} className={`p-2 rounded font-bold text-sm ${newProductForm.availability.includes(day) ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>{day}</button>))}</div>
                  </div>
                  <div className="flex gap-4">
                    <button onClick={handleAddProduct} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-bold">Add</button>
                    <button onClick={() => setShowNewProductForm(false)} className="flex-1 bg-gray-400 hover:bg-gray-500 text-white py-2 rounded-lg font-bold">Cancel</button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {currentFarmer.products.map((product) => (
                  <div key={product.id} className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800">{product.name}</h3>
                        <p className="text-gray-600 text-lg">₹{product.price} per {product.unit}</p>
                        <div className="mt-3 flex flex-wrap gap-2"><span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">Stock: {product.quantity}</span><span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">Sold: {product.sold}</span><span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">₹{product.revenue}</span></div>
                      </div>
                      <div className="flex gap-2 flex-col">
                        <button onClick={() => updateProductQuantity(product.id, product.quantity + 5)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-bold text-sm">+5</button>
                        <button onClick={() => updateProductQuantity(product.id, product.quantity - 5)} className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded font-bold text-sm">-5</button>
                        <button onClick={() => deleteProduct(product.id)} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-bold text-sm">Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentView === 'orders' && (
            <div>
              <h1 className="text-4xl font-bold text-green-700 mb-8">Buyer Orders & Reviews</h1>
              {farmerReceiveOrders.length === 0 ? (
                <div className="bg-white p-12 rounded-lg shadow-lg text-center"><CheckCircle size={48} className="mx-auto text-gray-400 mb-4" /><p className="text-gray-600 text-lg">No orders</p></div>
              ) : (
                <div className="space-y-4">
                  {farmerReceiveOrders.map(order => (
                    <div key={order.id} className="bg-white p-6 rounded-lg shadow-lg">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <h3 className="text-xl font-bold text-gray-800 mb-2">Order #{order.id}</h3>
                          <p className="text-sm text-gray-600 mb-4">{order.timestamp}</p>
                          <div className="space-y-2 text-sm mb-4">
                            <p><strong>Buyer:</strong> {order.buyerName}</p>
                            <p><strong>Distance:</strong> {order.deliveryDistance.toFixed(1)} km</p>
                            <p><strong>Items:</strong></p>
                            {order.items.map((item, idx) => (<p key={idx} className="text-gray-600 ml-4">• {item.name} ({item.quantity} {item.unit})</p>))}
                            <p className="font-bold text-lg text-green-600">₹{order.total}</p>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            <select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)} className="border-2 border-gray-300 rounded-lg p-2 text-sm font-bold">
                              <option>New Order</option>
                              <option>Processing</option>
                              <option>Ready for Delivery</option>
                              <option>Delivered</option>
                            </select>
                            <span className={`px-3 py-2 rounded text-sm font-bold ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>{order.status}</span>
                          </div>
                        </div>
                        <div>
                          <MapVisualization farmLocation={currentFarmer.location} buyerLocation={order.buyerLocation} deliveryRadius={currentFarmer.deliveryRadius} />
                        </div>
                      </div>
                      {order.rating > 0 && (
                        <div className="mt-4 pt-4 border-t-2">
                          <h4 className="font-bold text-gray-800 mb-2">Buyer Review:</h4>
                          <div className="flex items-center gap-2">
                            <div className="flex gap-1">{[...Array(5)].map((_, i) => (<Star key={i} size={18} className={i < order.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} />))}</div>
                            <span className="text-sm text-gray-600">"{order.comment}"</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentView === 'map' && (
            <div>
              <h1 className="text-4xl font-bold mb-8 text-green-700">Farm Location & Delivery</h1>
              <div className="bg-white p-8 rounded-lg shadow-lg">
                <div className="grid md:grid-cols-2 gap-8 mb-8">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-4">🗺️ Your Farm</h3>
                    <div className="space-y-2 text-sm mb-4">
                      <p><strong>Name:</strong> {currentFarmer.name}</p>
                      <p><strong>Location:</strong> {currentFarmer.location.lat.toFixed(4)}°N, {currentFarmer.location.lng.toFixed(4)}°E</p>
                      <p><strong>Delivery:</strong> {currentFarmer.deliveryRadius} km</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-4">📊 Stats</h3>
                    <div className="space-y-2 text-sm">
                      <p><strong>Products:</strong> {currentFarmer.products.length}</p>
                      <p><strong>Orders:</strong> {farmerReceiveOrders.length}</p>
                      <p><strong>Avg Distance:</strong> {farmerReceiveOrders.length > 0 ? (farmerReceiveOrders.reduce((sum, o) => sum + o.deliveryDistance, 0) / farmerReceiveOrders.length).toFixed(1) : 0} km</p>
                    </div>
                  </div>
                </div>
                <MapVisualization farmLocation={currentFarmer.location} buyerLocation={buyerCurrentLocation} deliveryRadius={currentFarmer.deliveryRadius} />
              </div>
            </div>
          )}

          {currentView === 'sales' && (
            <div>
              <h1 className="text-4xl font-bold mb-8 text-green-700">Sales Analytics</h1>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-lg shadow-lg">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"><BarChart3 size={24} className="text-green-600" />Product Performance</h3>
                  <div className="space-y-4">
                    {currentFarmer.products.map((product) => (
                      <div key={product.id} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <p className="font-semibold text-gray-800">{product.name}</p>
                          <p className="text-green-600 font-bold">₹{(product.revenue).toLocaleString('en-IN')}</p>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-green-600 h-2 rounded-full" style={{ width: `${Math.min((product.sold / 50) * 100, 100)}%` }}></div>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">{product.sold} units sold</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-lg">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Revenue Summary</h3>
                  <div className="space-y-4">
                    <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg border-l-4 border-green-600">
                      <p className="text-gray-600 text-sm">Total Revenue</p>
                      <p className="text-3xl font-bold text-green-600">₹{currentFarmer.products.reduce((sum, p) => sum + p.revenue, 0).toLocaleString('en-IN')}</p>
                    </div>
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg border-l-4 border-blue-600">
                      <p className="text-gray-600 text-sm">Units Sold</p>
                      <p className="text-3xl font-bold text-blue-600">{currentFarmer.products.reduce((sum, p) => sum + p.sold, 0)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};

export default LocalFoodMarketplace;
