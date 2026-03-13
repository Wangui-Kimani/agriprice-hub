// app/signup/page.tsx - SIMPLE WORKING VERSION
'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import '../pages.css';

function SignupContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [userType, setUserType] = useState<'farmer' | 'dealer' | 'officer'>('farmer');
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [passwordStrength, setPasswordStrength] = useState('weak');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const type = searchParams.get('type');
    if (type === 'dealer' || type === 'officer' || type === 'farmer') {
      setUserType(type);
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'password') {
      let strength = 0;
      if (value.length >= 8) strength++;
      if (/[A-Z]/.test(value)) strength++;
      if (/[a-z]/.test(value)) strength++;
      if (/[0-9]/.test(value)) strength++;
      if (/[^A-Za-z0-9]/.test(value)) strength++;
      
      if (strength <= 2) setPasswordStrength('weak');
      else if (strength <= 4) setPasswordStrength('good');
      else setPasswordStrength('strong');
    }
    
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    
    // Basic validation
    if (!formData.fullName.trim()) {
      setError('Full name is required');
      return;
    }
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setLoading(true);
    
    try {
      // Direct API call - no imports needed
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          fullName: formData.fullName,
          role: userType
        })
      });
      
      const result = await response.json();
      
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        setFormData({ fullName: '', email: '', password: '', confirmPassword: '' });
        alert('Account created successfully!');
        setTimeout(() => router.push('/login'), 2000);
      }
    } catch (error: any) {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'officer': return 'Market Officer';
      case 'dealer': return 'Agro-Dealer';
      case 'farmer': return 'Farmer';
      default: return 'User';
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <Link href="/" className="back-home">
            <i className="fas fa-arrow-left"></i> Back to Home
          </Link>
          <div className="logo">
            <i className="fas fa-tractor"></i>
            <span>Agri Price</span>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-card-content">
            <div className="auth-card-header">
              <div className="user-type-indicator">
                <span className={`type-badge ${userType}`}>
                  <i className={`fas ${userType === 'officer' ? 'fa-user-tie' : userType === 'dealer' ? 'fa-store' : 'fa-seedling'}`}></i>
                  {getRoleDisplayName(userType)}
                </span>
              </div>
              <h1>Create your account</h1>
              <p className="auth-subtitle">
                {userType === 'officer' 
                  ? 'Join as a certified market officer to help farmers and dealers thrive.'
                  : userType === 'dealer'
                  ? 'Join as an agro-dealer to connect with farmers and expand your business.'
                  : 'Join as a farmer to sell your produce directly to verified markets.'}
              </p>
            </div>

            {error && <div className="error-message"><i className="fas fa-exclamation-circle"></i> {error}</div>}
            {success && <div className="success-message"><i className="fas fa-check-circle"></i> Account created successfully! Redirecting to login...</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="fullName">Full Name *</label>
                <input type="text" id="fullName" name="fullName" placeholder="e.g. Johnathan Smith" value={formData.fullName} onChange={handleInputChange} required disabled={loading} />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <div className="input-wrapper">
                  <input type="email" id="email" name="email" placeholder="you@example.com" value={formData.email} onChange={handleInputChange} required disabled={loading} />
                  <i className="fas fa-envelope"></i>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password">Create Password *</label>
                <div className="password-input-wrapper">
                  <input type="password" id="password" name="password" placeholder="Create a secure password" value={formData.password} onChange={handleInputChange} required disabled={loading} minLength={8} />
                  <i className="fas fa-lock"></i>
                </div>
                <div className="password-strength">
                  <div className="strength-indicator"><div className={`strength-bar ${passwordStrength}`}></div></div>
                  <div className="strength-text-wrapper">
                    <span className="strength-text">Strength: </span>
                    <span className={`strength-value ${passwordStrength}`}>{passwordStrength.charAt(0).toUpperCase() + passwordStrength.slice(1)}</span>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password *</label>
                <div className="password-input-wrapper">
                  <input type="password" id="confirmPassword" name="confirmPassword" placeholder="Re-enter your password" value={formData.confirmPassword} onChange={handleInputChange} required disabled={loading} minLength={8} />
                  <i className="fas fa-lock"></i>
                </div>
              </div>

              <div className="form-group terms-agreement">
                <input type="checkbox" id="terms" required disabled={loading} />
                <label htmlFor="terms">By signing up, you agree to our <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link></label>
              </div>

              <button type="submit" className={`btn btn-primary btn-auth ${userType}`} disabled={loading}>
                {loading ? <><i className="fas fa-spinner fa-spin"></i> Creating Account...</> : `Create ${getRoleDisplayName(userType)} Account`}
              </button>

              <div className="auth-footer">
                <p>Already have an account? <Link href="/login">Log In</Link></p>
                <div className="switch-role">
                  <p>Not a {getRoleDisplayName(userType)}?</p>
                  <div className="role-links">
                    <Link href="/signup?type=officer" onClick={() => setUserType('officer')}>Join as Officer</Link>
                    <Link href="/signup?type=dealer" onClick={() => setUserType('dealer')}>Join as Dealer</Link>
                    <Link href="/signup?type=farmer" onClick={() => setUserType('farmer')}>Join as Farmer</Link>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Signup() {
  return (
    <Suspense fallback={
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-card-content flex items-center justify-center p-12">
              <i className="fas fa-spinner fa-spin fa-2x"></i>
              <span className="ml-3">Loading signup page...</span>
            </div>
          </div>
        </div>
      </div>
    }>
      <SignupContent />
    </Suspense>
  );
}
