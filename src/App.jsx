import React, { useState, useEffect, useMemo } from 'react';
import './styles/ui.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { databases, storage, IDgen } from './appwrite';

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  // Shop UI states
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [view, setView] = useState('home');
  const [isAdmin, setIsAdmin] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/success') setView('success');
    if (path === '/cancel') setView('cancel');
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await databases.listDocuments(
          import.meta.env.VITE_APPWRITE_DATABASE_ID,
          import.meta.env.VITE_APPWRITE_COLLECTION_ID
        );
        setProducts(res.documents || []);
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        // small delay so the spinner is visible briefly for a nicer effect
        setTimeout(() => setLoading(false), 200);
      }
    };
    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const setC = new Set();
    products.forEach(p => { if (p.category) setC.add(p.category); });
    return ['All', ...Array.from(setC)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = (products || []).slice();

    // search
    const q = (searchQuery || '').trim().toLowerCase();
    if (q) {
      list = list.filter(p => {
        const name = (p.name || '').toLowerCase();
        const desc = (p.description || '').toLowerCase();
        return name.includes(q) || desc.includes(q);
      });
    }

    // category
    if (selectedCategory && selectedCategory !== 'All') {
      list = list.filter(p => p.category === selectedCategory);
    }

    // price range
    const min = parseFloat(minPrice);
    const max = parseFloat(maxPrice);
    if (!Number.isNaN(min)) list = list.filter(p => (p.price || 0) >= min);
    if (!Number.isNaN(max)) list = list.filter(p => (p.price || 0) <= max);

    // sort
    if (sortBy === 'price-asc') list.sort((a,b)=> (a.price||0)-(b.price||0));
    else if (sortBy === 'price-desc') list.sort((a,b)=> (b.price||0)-(a.price||0));
    else if (sortBy === 'name-asc') list.sort((a,b)=> (a.name||'').localeCompare(b.name||''));
    else if (sortBy === 'name-desc') list.sort((a,b)=> (b.name||'').localeCompare(a.name||''));
    // newest can remain as-is (backend order)

    return list;
  }, [products, searchQuery, selectedCategory, minPrice, maxPrice, sortBy]);

  const addToCart = (product) => {
    setCart(prev => {
      const exists = prev.find(p => p.$id === product.$id);
      if (exists) {
        return prev.map(p => p.$id === product.$id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setView('home');
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(p => p.$id !== id));
  };

useEffect(() => {
  const loader = document.getElementById('page-loader');
  if (loader) loader.style.display = 'none';
}, []);

  const handlePayment = async () => {
    const response = await fetch('http://localhost:4242/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cart }),
    });
    const data = await response.json();
    window.location.href = data.url;
  };

  const LoginForm = () => {
    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');

    const handleLogin = () => {
      if (email === 'admin@demo.com' && pass === 'demo123') {
        setIsAdmin(true);
        setView('admin');
      } else {
        alert('Invalid credentials');
      }
    };

    return (
      <div>
        <h2>Admin Login</h2>
        <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input type="password" placeholder="Password" value={pass} onChange={e => setPass(e.target.value)} />
        <button onClick={handleLogin}>Login</button>
      </div>
    );
  };

  const LoadingOverlay = () => (
    <div className="page-loading" aria-hidden={loading ? 'false' : 'true'}>
      <div className="spinner" />
      <div className="loading-text">Loading store...</div>
    </div>
  );

  const Newsletter = () => {
    const [email, setEmail] = useState('');
    const handleSignup = (e) => {
      e.preventDefault();
      if (!email || !email.includes('@')) return alert('Enter a valid email');
      // In a real app you'd POST to your newsletter endpoint; here we just confirm
      alert(`Thanks — ${email} has been signed up!`);
      setEmail('');
    };
    return (
      <form onSubmit={handleSignup} className="newsletter">
        <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <button className="btn" type="submit">Subscribe</button>
      </form>
    );
  };

  const AdminDashboard = () => {
    const [form, setForm] = useState({ name: '', price: '', imageFile: null, description: '' });

    const handleAdd = async () => {
      if (!form.name || !form.price || !form.imageFile) return alert('All fields required');

      try {
        const file = await storage.createFile(
          import.meta.env.VITE_APPWRITE_BUCKET_ID,
          IDgen.unique(),
          form.imageFile
        );
        const imageUrl = `https://cloud.appwrite.io/v1/storage/buckets/${import.meta.env.VITE_APPWRITE_BUCKET_ID}/files/${file.$id}/view?project=${import.meta.env.VITE_APPWRITE_PROJECT_ID}`;

        await databases.createDocument(
          import.meta.env.VITE_APPWRITE_DATABASE_ID,
          import.meta.env.VITE_APPWRITE_COLLECTION_ID,
          IDgen.unique(),
          {
            name: form.name,
            price: parseFloat(form.price),
            image: imageUrl,
            description: form.description
          }
        );

        alert('Product added!');
        setForm({ name: '', price: '', imageFile: null, description: '' });
        setView('home');
      } catch (err) {
        console.error(err);
        alert('Failed to add product');
      }
    };

    const handleEdit = (product) => {
      setEditingProduct(product);
      setForm({ name: product.name, price: product.price, imageFile: null, description: product.description });
    };

    const handleUpdate = async () => {
      if (!form.name || !form.price) return alert('Name and price required');

      try {
        let imageUrl = editingProduct.image;
        if (form.imageFile) {
          const file = await storage.createFile(
            import.meta.env.VITE_APPWRITE_BUCKET_ID,
            IDgen.unique(),
            form.imageFile
          );
          imageUrl = `https://cloud.appwrite.io/v1/storage/buckets/${import.meta.env.VITE_APPWRITE_BUCKET_ID}/files/${file.$id}/view?project=${import.meta.env.VITE_APPWRITE_PROJECT_ID}`;
        }

        await databases.updateDocument(
          import.meta.env.VITE_APPWRITE_DATABASE_ID,
          import.meta.env.VITE_APPWRITE_COLLECTION_ID,
          editingProduct.$id,
          {
            name: form.name,
            price: parseFloat(form.price),
            image: imageUrl,
            description: form.description
          }
        );

        alert('Product updated!');
        setEditingProduct(null);
        setForm({ name: '', price: '', imageFile: null, description: '' });
        setView('home');
      } catch (err) {
        console.error(err);
        alert('Failed to update product');
      }
    };

    const handleDelete = async (id) => {
      try {
        await databases.deleteDocument(
          import.meta.env.VITE_APPWRITE_DATABASE_ID,
          import.meta.env.VITE_APPWRITE_COLLECTION_ID,
          id
        );
        setProducts(prev => prev.filter(p => p.$id !== id));
      } catch (err) {
        console.error(err);
        alert('Failed to delete product');
      }
    };

    return (
      <div>
        <h1>🛠 Admin Dashboard</h1>
        <h2>{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
        <input placeholder="Name" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Price" value={form.price || ''} onChange={e => setForm({ ...form, price: e.target.value })} />
        <input type="file" accept="image/*" onChange={e => setForm({ ...form, imageFile: e.target.files[0] })} />
        <textarea placeholder="Description" value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} />
        {editingProduct ? (
          <button onClick={handleUpdate}>Save Changes</button>
        ) : (
          <button onClick={handleAdd}>Add Product</button>
        )}

        <h2 style={{ marginTop: '2rem' }}>Current Products</h2>
        {products.map(p => (
          <div key={p.$id} style={{ borderBottom: '1px solid #ccc', padding: '1rem 0' }}>
            <strong>{p.name}</strong> - ${p.price}
            <button onClick={() => handleDelete(p.$id)} style={{ marginLeft: '1rem' }}>Delete</button>
            <button onClick={() => handleEdit(p)} style={{ marginLeft: '0.5rem' }}>Edit</button>
          </div>
        ))}
      </div>
    );
  };


const About = () => (
  <div style={{
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '4rem 2rem',
    background: 'linear-gradient(135deg, #f8f9ff 0%, #e8f2ff 100%)',
    minHeight: '80vh'
  }}>
    {/* Hero Section */}
    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
      <h1 style={{
        fontSize: '3.5rem',
        fontWeight: 800,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        marginBottom: '1.5rem'
      }}>About Ecomstore</h1>
      <p style={{
        fontSize: '1.25rem',
        color: '#4a5568',
        lineHeight: '1.8',
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        Revolutionizing online shopping with cutting-edge technology, premium user experience, 
        and a commitment to connecting customers with the products they love. Built with modern 
        React architecture and powered by secure payment processing.
      </p>
    </div>

    {/* Stats Section */}
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '2rem',
      marginBottom: '4rem'
    }}>
      {[
        { number: '50K+', label: 'Happy Customers' },
        { number: '10K+', label: 'Products Available' },
        { number: '99.9%', label: 'Uptime Guarantee' },
        { number: '24/7', label: 'Customer Support' }
      ].map((stat, index) => (
        <div key={index} style={{
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(10px)',
          padding: '2rem',
          borderRadius: '16px',
          textAlign: 'center',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.3s ease',
          cursor: 'pointer'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-8px)';
          e.currentTarget.style.boxShadow = '0 16px 48px rgba(0, 0, 0, 0.15)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1)';
        }}>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: 700,
            color: '#667eea',
            marginBottom: '0.5rem'
          }}>{stat.number}</div>
          <div style={{
            fontSize: '1rem',
            color: '#4a5568',
            fontWeight: 500
          }}>{stat.label}</div>
        </div>
      ))}
    </div>

    {/* Features Section */}
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
      gap: '2rem',
      marginBottom: '4rem'
    }}>
      {[
        { icon: '🚀', title: 'Lightning Fast Performance', desc: 'Built with React + Vite for blazing-fast load times and smooth user interactions. Optimized for performance across all devices and browsers.' },
        { icon: '🔒', title: 'Secure Payments', desc: 'Integrated with Stripe for secure, PCI-compliant payment processing. Your financial data is protected with enterprise-grade encryption.' },
        { icon: '📱', title: 'Mobile-First Design', desc: 'Responsive design that works beautifully on smartphones, tablets, and desktops. Shop seamlessly from any device, anywhere.' },
        { icon: '☁️', title: 'Cloud-Powered Backend', desc: 'Powered by Appwrite for reliable data management, real-time updates, and scalable infrastructure that grows with your needs.' }
      ].map((feature, index) => (
        <div key={index} style={{
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          padding: '2.5rem',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
          transition: 'all 0.3s ease',
          cursor: 'pointer'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-8px)';
          e.currentTarget.style.boxShadow = '0 16px 48px rgba(0, 0, 0, 0.15)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.08)';
        }}>
          <span style={{
            fontSize: '3rem',
            marginBottom: '1.5rem',
            display: 'block'
          }}>{feature.icon}</span>
          <h3 style={{
            fontSize: '1.5rem',
            fontWeight: 600,
            color: '#2d3748',
            marginBottom: '1rem'
          }}>{feature.title}</h3>
          <p style={{
            color: '#4a5568',
            lineHeight: '1.6',
            fontSize: '1rem'
          }}>{feature.desc}</p>
        </div>
      ))}
    </div>

    {/* Mission Section */}
    <div style={{
      background: 'rgba(255, 255, 255, 0.9)',
      backdropFilter: 'blur(10px)',
      padding: '3rem',
      borderRadius: '24px',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      boxShadow: '0 12px 40px rgba(0, 0, 0, 0.1)',
      textAlign: 'center',
      marginBottom: '4rem'
    }}>
      <h2 style={{
        fontSize: '2.5rem',
        fontWeight: 700,
        color: '#2d3748',
        marginBottom: '1.5rem'
      }}>Our Mission</h2>
      <p style={{
        fontSize: '1.125rem',
        color: '#4a5568',
        lineHeight: '1.8',
        maxWidth: '900px',
        margin: '0 auto'
      }}>
        At Ecomstore, we believe shopping should be effortless, secure, and enjoyable. 
        We're dedicated to creating an exceptional e-commerce experience that connects 
        customers with quality products while supporting businesses of all sizes. 
        Our platform combines cutting-edge technology with human-centered design to 
        make online shopping a pleasure, not a chore.
      </p>
    </div>

    {/* Team Section */}
    <div style={{ textAlign: 'center' }}>
      <h2 style={{
        fontSize: '2.5rem',
        fontWeight: 700,
        color: '#2d3748',
        marginBottom: '3rem'
      }}>Meet Our Team</h2>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '2rem'
      }}>
        {[
          { emoji: '👨‍💻', name: 'Alex Chen', role: 'Lead Developer', desc: 'Full-stack engineer with 8+ years experience building scalable e-commerce platforms.' },
          { emoji: '👩‍🎨', name: 'Sarah Johnson', role: 'UX/UI Designer', desc: 'Creative designer focused on crafting intuitive and beautiful user experiences.' },
          { emoji: '👨‍💼', name: 'Mike Rodriguez', role: 'Product Manager', desc: 'Strategic thinker who ensures our platform meets real customer needs and business goals.' }
        ].map((member, index) => (
          <div key={index} style={{
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            padding: '2rem',
            borderRadius: '20px',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-8px)';
            e.currentTarget.style.boxShadow = '0 16px 48px rgba(0, 0, 0, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.08)';
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              margin: '0 auto 1rem',
              boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)'
            }}>{member.emoji}</div>
            <h4 style={{
              fontSize: '1.25rem',
              fontWeight: 600,
              color: '#2d3748',
              marginBottom: '0.5rem'
            }}>{member.name}</h4>
            <p style={{
              color: '#667eea',
              fontWeight: 500,
              marginBottom: '1rem'
            }}>{member.role}</p>
            <p style={{
              color: '#4a5568',
              fontSize: '0.95rem',
              lineHeight: '1.5'
            }}>{member.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

  const Contact = () => (
     <div style={{
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '4rem 2rem',
    background: 'linear-gradient(135deg, #f8f9ff 0%, #e8f2ff 100%)',
    minHeight: '80vh'
  }}>
    {/* Hero Section */}
    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
      <h1 style={{
        fontSize: '3.5rem',
        fontWeight: 800,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        marginBottom: '1.5rem'
      }}>Get In Touch</h1>
      <p style={{
        fontSize: '1.25rem',
        color: '#4a5568',
        lineHeight: '1.8',
        maxWidth: '600px',
        margin: '0 auto'
      }}>
        We're here to help! Reach out to our team for support, partnerships, 
        or any questions about Ecomstore.
      </p>
    </div>

    {/* Contact Cards */}
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
      gap: '2rem',
      marginBottom: '4rem'
    }}>
      {[
        {
          icon: '📧',
          title: 'Email Support',
          primary: 'support@ecomstore.com',
          secondary: 'We typically respond within 24 hours',
          action: 'mailto:support@ecomstore.com'
        },
        {
          icon: '📱',
          title: 'Phone Support',
          primary: '+1 (555) 123-4567',
          secondary: 'Monday - Friday, 9AM - 6PM EST',
          action: 'tel:+15551234567'
        },
        {
          icon: '📍',
          title: 'Our Location',
          primary: 'Mutare, Zimbabwe',
          secondary: 'Building innovative solutions from Africa',
          action: 'https://maps.google.com/?q=Mutare,Zimbabwe'
        }
      ].map((contact, index) => (
        <div key={index} style={{
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          padding: '2.5rem',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
          transition: 'all 0.3s ease',
          cursor: 'pointer',
          textAlign: 'center'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-8px)';
          e.currentTarget.style.boxShadow = '0 16px 48px rgba(0, 0, 0, 0.15)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.08)';
        }}
        onClick={() => window.open(contact.action, contact.icon === '📧' || contact.icon === '📱' ? '_self' : '_blank')}>
          <div style={{
            fontSize: '3rem',
            marginBottom: '1.5rem',
            display: 'block'
          }}>{contact.icon}</div>
          <h3 style={{
            fontSize: '1.5rem',
            fontWeight: 600,
            color: '#2d3748',
            marginBottom: '1rem'
          }}>{contact.title}</h3>
          <p style={{
            fontSize: '1.125rem',
            fontWeight: 600,
            color: '#667eea',
            marginBottom: '0.5rem'
          }}>{contact.primary}</p>
          <p style={{
            color: '#4a5568',
            fontSize: '0.95rem',
            lineHeight: '1.5'
          }}>{contact.secondary}</p>
        </div>
      ))}
    </div>

    {/* Contact Form */}
    <div style={{
      background: 'rgba(255, 255, 255, 0.9)',
      backdropFilter: 'blur(10px)',
      padding: '3rem',
      borderRadius: '24px',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      boxShadow: '0 12px 40px rgba(0, 0, 0, 0.1)',
      marginBottom: '4rem'
    }}>
      <h2 style={{
        fontSize: '2.5rem',
        fontWeight: 700,
        color: '#2d3748',
        marginBottom: '1.5rem',
        textAlign: 'center'
      }}>Send Us a Message</h2>
      <form style={{
        maxWidth: '600px',
        margin: '0 auto'
      }} onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const message = `Name: ${formData.get('name')}\nEmail: ${formData.get('email')}\nSubject: ${formData.get('subject')}\nMessage: ${formData.get('message')}`;
        window.open(`mailto:support@ecomstore.com?subject=${encodeURIComponent(formData.get('subject'))}&body=${encodeURIComponent(message)}`);
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem',
          marginBottom: '1.5rem'
        }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '1rem',
              fontWeight: 500,
              color: '#2d3748',
              marginBottom: '0.5rem'
            }}>Full Name</label>
            <input
              type="text"
              name="name"
              required
              style={{
                width: '100%',
                padding: '1rem',
                border: '2px solid rgba(102, 126, 234, 0.2)',
                borderRadius: '12px',
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(10px)'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#667eea';
                e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(102, 126, 234, 0.2)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
          <div>
            <label style={{
              display: 'block',
              fontSize: '1rem',
              fontWeight: 500,
              color: '#2d3748',
              marginBottom: '0.5rem'
            }}>Email Address</label>
            <input
              type="email"
              name="email"
              required
              style={{
                width: '100%',
                padding: '1rem',
                border: '2px solid rgba(102, 126, 234, 0.2)',
                borderRadius: '12px',
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(10px)'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#667eea';
                e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(102, 126, 234, 0.2)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            fontSize: '1rem',
            fontWeight: 500,
            color: '#2d3748',
            marginBottom: '0.5rem'
          }}>Subject</label>
          <input
            type="text"
            name="subject"
            required
            style={{
              width: '100%',
              padding: '1rem',
              border: '2px solid rgba(102, 126, 234, 0.2)',
              borderRadius: '12px',
              fontSize: '1rem',
              transition: 'all 0.3s ease',
              background: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(10px)'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#667eea';
              e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(102, 126, 234, 0.2)';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>
        <div style={{ marginBottom: '2rem' }}>
          <label style={{
            display: 'block',
            fontSize: '1rem',
            fontWeight: 500,
            color: '#2d3748',
            marginBottom: '0.5rem'
          }}>Message</label>
          <textarea
            name="message"
            required
            rows="5"
            style={{
              width: '100%',
              padding: '1rem',
              border: '2px solid rgba(102, 126, 234, 0.2)',
              borderRadius: '12px',
              fontSize: '1rem',
              transition: 'all 0.3s ease',
              background: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(10px)',
              resize: 'vertical',
              minHeight: '120px'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#667eea';
              e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(102, 126, 234, 0.2)';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>
        <button
          type="submit"
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            padding: '1rem 2rem',
            borderRadius: '12px',
            fontSize: '1.125rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 8px 24px rgba(102, 126, 234, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 16px rgba(102, 126, 234, 0.3)';
          }}
        >
          Send Message
        </button>
      </form>
    </div>

    {/* Business Hours */}
    <div style={{
      background: 'rgba(255, 255, 255, 0.9)',
      backdropFilter: 'blur(10px)',
      padding: '2.5rem',
      borderRadius: '20px',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
      textAlign: 'center'
    }}>
      <h3 style={{
        fontSize: '1.75rem',
        fontWeight: 600,
        color: '#2d3748',
        marginBottom: '1.5rem'
      }}>Business Hours</h3>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        maxWidth: '600px',
        margin: '0 auto'
      }}>
        {[
          { day: 'Monday - Friday', hours: '9:00 AM - 6:00 PM' },
          { day: 'Saturday', hours: '10:00 AM - 4:00 PM' },
          { day: 'Sunday', hours: 'Closed' }
        ].map((schedule, index) => (
          <div key={index} style={{
            padding: '1rem',
            background: 'rgba(102, 126, 234, 0.1)',
            borderRadius: '12px',
            border: '1px solid rgba(102, 126, 234, 0.2)'
          }}>
            <div style={{
              fontWeight: 600,
              color: '#2d3748',
              marginBottom: '0.25rem'
            }}>{schedule.day}</div>
            <div style={{
              color: '#667eea',
              fontSize: '0.95rem'
            }}>{schedule.hours}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

  return (
    <div>
      <Navbar setView={setView} />
      {loading && <LoadingOverlay />}
      <main style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
        {view === 'home' && (
          <>
            <h1>Our Products</h1>

            <div className="shop-layout">
              <div className="main-col">
                <div className="filters">
              <input
                aria-label="Search products"
                className="search"
                placeholder="Search products, e.g. 't-shirt'"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />

              <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className="control">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>

              <input className="control" placeholder="Min" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
              <input className="control" placeholder="Max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />

              <select className="control" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="newest">Default</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="name-asc">Name: A → Z</option>
                <option value="name-desc">Name: Z → A</option>
              </select>

              <button className="btn ghost" onClick={() => { setSearchQuery(''); setMinPrice(''); setMaxPrice(''); setSelectedCategory('All'); setSortBy('newest'); }}>Clear</button>
            </div>

                <div style={{ marginBottom: '0.5rem' }}><strong>{filteredProducts.length}</strong> results</div>

                <div className="product-grid-area">
                  {filteredProducts.map(product => (
                    <div key={product.$id} className="product-card-compact">
                      <div className="card-image-wrap">
                        <img src={product.image} alt={product.name} className="card-image" />
                      </div>
                      <div className="card-body">
                        <h3 className="card-title">{product.name}</h3>
                        <div className="card-row">
                          <span className="card-price">${product.price}</span>
                          <div className="card-actions">
                            <button onClick={() => { setSelectedProduct(product); setView('product'); }} className="btn ghost">View</button>
                            <button onClick={() => addToCart(product)} className="btn">Add</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: '1rem' }}>
                  <button onClick={() => setView('checkout')} className="btn primary">🛒 Go to Cart ({cart.length})</button>
                </div>
              </div>

              <aside className="sidebar">
                <section className="sidebar-section">
                  <h4>Cart Summary</h4>
                  {cart.length === 0 ? (
                    <p>Your cart is empty.</p>
                  ) : (
                    <div>
                      {cart.map(ci => (
                        <div key={ci.$id} className="mini-cart-item">
                          <span>{ci.name}</span>
                          <span>×{ci.quantity}</span>
                        </div>
                      ))}
                      <div className="mini-total">Total: ${cart.reduce((s,i)=>s+(i.price||0)*i.quantity,0)}</div>
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                        <button className="btn" onClick={() => setView('checkout')}>View Cart</button>
                        <button className="btn primary" onClick={handlePayment}>Checkout</button>
                      </div>
                    </div>
                  )}
                </section>

                <section className="sidebar-section">
                  <h4>Quick Categories</h4>
                  <div className="chip-list">
                    {categories.map(c => (
                      <button key={c} onClick={() => setSelectedCategory(c)} className={`chip ${selectedCategory===c? 'active':''}`}>{c}</button>
                    ))}
                  </div>
                </section>

                <section className="sidebar-section">
                  <h4>Featured</h4>
                  {(products.slice(0,3) || []).map(fp => (
                    <div key={fp.$id} className="featured-item">
                      <img src={fp.image} alt={fp.name} className="featured-img" />
                      <div>
                        <div style={{ fontWeight: 700 }}>{fp.name}</div>
                        <div style={{ color: '#666' }}>${fp.price}</div>
                      </div>
                    </div>
                  ))}
                </section>

                <section className="sidebar-section">
                  <h4>Newsletter</h4>
                  <Newsletter />
                </section>
              </aside>
            </div>
          </>
        )}

        {view === 'product' && selectedProduct && (
          <>
            <button onClick={() => setView('home')} style={{ marginBottom: '1rem' }}>← Back</button>
            <div>
              <div style={{ position: 'relative', paddingBottom: '75%', maxWidth: '500px' }}>
                <img 
                  src={selectedProduct.image} 
                  alt={selectedProduct.name}
                  style={{ 
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }} 
                />
              </div>
              <h2>{selectedProduct.name}</h2>
              <p>${selectedProduct.price}</p>
              <p>{selectedProduct.description}</p>
              <button onClick={() => addToCart(selectedProduct)}>Add to Cart</button>
            </div>
          </>
        )}

        {view === 'checkout' && (
          <div>
            <h1>🛒 Your Cart</h1>
            {cart.length === 0 ? (
              <p>Your cart is empty.</p>
            ) : (
              <div>
                {cart.map(item => (
                  <div key={item.$id} style={{ borderBottom: '1px solid #ccc', padding: '1rem 0' }}>
                    <h2>{item.name}</h2>
                    <p>Quantity: {item.quantity}</p>
                    <p>Price: ${item.price * item.quantity}</p>
                    <button onClick={() => removeFromCart(item.$id)}>Remove</button>
                  </div>
                ))}
                <h2>Total: ${cart.reduce((sum, item) => sum + item.price * item.quantity, 0)}</h2>
                <button onClick={handlePayment} style={{ marginTop: '1rem', background: 'green', color: 'white', padding: '0.5rem 1rem' }}>
                  Proceed to Payment
                </button>
              </div>
            )}
          </div>
        )}

        {view === 'success' && (
          <div>
            <h1>✅ Payment Successful!</h1>
            <p>Thank you for your order. You’ll receive a confirmation email shortly.</p>
            <button onClick={() => setView('home')}>Back to Store</button>
          </div>
        )}

        {view === 'cancel' && (
          <div>
            <h1>❌ Payment Cancelled</h1>
            <p>No worries — your cart is still here if you want to try again.</p>
            <button onClick={() => setView('checkout')}>Return to Cart</button>
          </div>
        )}

        {view === 'admin' && (
          isAdmin ? <AdminDashboard /> : <LoginForm />
        )}

        {view === 'about' && <About />}
        {view === 'contact' && <Contact />}
      </main>
      <Footer />
    </div>
  );
}