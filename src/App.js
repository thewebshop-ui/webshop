import React, { useState, useEffect } from 'react';
import { CssBaseline } from '@material-ui/core';
import { BrowserRouter as Router, Switch, Route } from 'react-router-dom';
import { Navbar, Products, Cart, Filters } from './components';
import createMuiTheme from '@material-ui/core/styles/createMuiTheme';
import { ThemeProvider } from '@material-ui/styles';
import './styles.css';
import { v4 as uuidv4 } from 'uuid';
import Cookies from 'js-cookie';

window.results = {
  id: uuidv4(),
  subjectGroup: Math.random() < 0.5 ? "test" : "control",
  startTime: new Date(),
  clicksProductinformation: 0,
  productInfoDwellTime: 0  // 👈 NEU
};


const App = () => {
  const productsEndpoint = process.env.REACT_APP_PRODUCTS_ENDPOINT;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ line_items: [], total_items: 0, subtotal: { formatted: 0 } });

  const [filterState, setFilterState] = useState({
    gender: '',
    size: '',
    categories: []
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (products.length === 0) return;

    const savedCart = Cookies.get('cart');
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        const syncedCart = updateCartWithLatestProducts(parsedCart, products);
        setCart(updateCartTotal(syncedCart));
      } catch (e) {
        console.error('Invalid cart cookie', e);
      }
    }
  }, [products]);

  useEffect(() => {
    Cookies.set('cart', JSON.stringify(cart), { expires: 7 });
  }, [cart]);

  const fetchProducts = async () => {
    if (!productsEndpoint) {
      setProducts([]);
      console.warn('REACT_APP_PRODUCTS_ENDPOINT is not configured. No products loaded.');
      return;
    }

    try {
      const response = await fetch(productsEndpoint);
      if (!response.ok) throw new Error(`Failed to fetch products (${response.status})`);

      const data = await response.json();
      if (Array.isArray(data)) {
        setProducts(data);
        return;
      }

      if (data?.products && Array.isArray(data.products)) {
        setProducts(data.products);
        return;
      }

      throw new Error('Invalid products response format');
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    }
  };

  const updateCartWithLatestProducts = (savedCart, currentProducts) => {
    const updatedItems = savedCart.line_items.map((item) => {
      const updatedProduct = currentProducts.find(p => p.id === item.product_id);
      return updatedProduct
        ? {
            ...item,
            name: updatedProduct.name,
            image: updatedProduct.image,
            categories: updatedProduct.categories,
            price: { formatted: updatedProduct.price.formatted }
          }
        : item;
    });

    return { ...savedCart, line_items: updatedItems };
  };

  const filterProducts = ({ gender = '', size = '', categories = [] }) => {
    setFilterState({ gender, size, categories });

    const filtered = products.filter((product) => {
      const productCategories = product.categories || [];

      const matchesGender = gender ? productCategories.includes(gender) : true;

      const matchesCategory =
        categories.length > 0
          ? categories.some(cat => productCategories.includes(cat))
          : true;

      const matchesSize = size
        ? Object.values(product.attributes || {}).some((section) =>
            Object.entries(section).some(([key, value]) =>
              key.toLowerCase().includes('größe') && value === size
            )
          )
        : true;

      return matchesGender && matchesCategory && matchesSize;
    });

    setProducts(filtered);
  };

  const handleAddToCart = (productId, quantity) => {
    setCart((prevCart) => {
      const existingItem = prevCart.line_items.find((item) => item.product_id === productId);
      let updatedItems;

      if (existingItem) {
        updatedItems = prevCart.line_items.map((item) =>
          item.product_id === productId ? { ...item, quantity: item.quantity + quantity } : item
        );
      } else {
        const product = products.find((p) => p.id === productId);
        if (!product) return prevCart;

        const newItem = {
          id: `item_${productId}`,
          product_id: productId,
          name: product.name,
          quantity,
          price: { formatted: product.price.formatted },
          image: product.image,
          categories: product.categories || []
        };

        updatedItems = [...prevCart.line_items, newItem];
      }

      return updateCartTotal({ ...prevCart, line_items: updatedItems });
    });
  };

  const handleUpdateCartQty = (lineItemId, quantity) => {
    setCart((prevCart) => {
      const updatedItems = prevCart.line_items.map((item) =>
        item.id === lineItemId ? { ...item, quantity } : item
      );
      return updateCartTotal({ ...prevCart, line_items: updatedItems });
    });
  };

  const handleRemoveFromCart = (lineItemId) => {
    setCart((prevCart) => {
      const updatedItems = prevCart.line_items.filter((item) => item.id !== lineItemId);
      return updateCartTotal({ ...prevCart, line_items: updatedItems });
    });
  };

  const handleEmptyCart = () => {
    Cookies.remove('cart');
    setCart(updateCartTotal({ ...cart, line_items: [] }));
  };

  const updateCartTotal = (updatedCart) => {
    const totalItems = updatedCart.line_items.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = updatedCart.line_items.reduce((acc, item) => acc + item.price.formatted * item.quantity, 0);

    return {
      ...updatedCart,
      total_items: totalItems,
      subtotal: {
        formatted: subtotal
      }
    };
  };

  const theme = createMuiTheme({
    typography: {
      h5: { fontWeight: 500 },
      fontFamily: ['Roboto', 'Arial', 'sans-serif'].join(',')
    }
  });

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  return (
    <Router>
      <div style={{ display: 'flex' }}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Navbar totalItems={cart.total_items} handleDrawerToggle={handleDrawerToggle} />
          <Switch>
            <Route exact path="/webshop2">
              <Filters filterProducts={filterProducts} keys={filterState} />
              <Products products={products} onAddToCart={handleAddToCart} />
            </Route>
            <Route exact path="/cart">
              <Cart
                cart={cart}
                onUpdateCartQty={handleUpdateCartQty}
                onRemoveFromCart={handleRemoveFromCart}
                onEmptyCart={handleEmptyCart}
              />
            </Route>
          </Switch>
        </ThemeProvider>
      </div>
    </Router>
  );
};

export default App;
