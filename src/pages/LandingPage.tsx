import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShoppingBag, 
  Store, 
  MessageCircle, 
  Zap, 
  Shield, 
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Star,
  Menu,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { Link } from 'react-router-dom';

// Navigation Component
function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How it Works', href: '#how-it-works' },
    { label: 'Testimonials', href: '#testimonials' },
    { label: 'Pricing', href: '#pricing' },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/80 backdrop-blur-xl shadow-soft'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sage to-mint flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-heading font-semibold text-slate">
              Grocto
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-grey hover:text-slate transition-colors relative group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-sage transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <Link to="/supermarket/login">
              <Button variant="ghost" className="text-sm font-medium">
                Sign In
              </Button>
            </Link>
            <Link to="/supermarket/register">
              <Button className="bg-sage hover:bg-sage-dark text-white rounded-full px-6">
                Start Free
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 text-slate" />
            ) : (
              <Menu className="w-6 h-6 text-slate" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="lg:hidden bg-white border-t border-gray-100"
        >
          <div className="px-4 py-6 space-y-4">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="block text-base font-medium text-slate"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-4 border-t border-gray-100 space-y-3">
              <Link to="/supermarket/login">
                <Button variant="outline" className="w-full">
                  Sign In
                </Button>
              </Link>
              <Link to="/supermarket/register">
                <Button className="w-full bg-sage hover:bg-sage-dark text-white">
                  Start Free
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
}

// Hero Section
function HeroSection() {
  const categories = [
    { icon: '🥬', label: 'Veggies', color: 'from-green-400 to-emerald-500' },
    { icon: '🥛', label: 'Dairy', color: 'from-blue-400 to-cyan-500' },
    { icon: '🍿', label: 'Snacks', color: 'from-orange-400 to-amber-500' },
    { icon: '🥤', label: 'Drinks', color: 'from-purple-400 to-pink-500' },
    { icon: '🏠', label: 'Home', color: 'from-rose-400 to-red-500' },
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-sand via-white to-sage/10">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-sage/20 rounded-full blur-3xl animate-pulse-soft" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-lavender/20 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-mint/10 rounded-full blur-3xl" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <Badge className="mb-6 bg-white/80 backdrop-blur-sm text-sage border-sage/20 px-4 py-1.5 text-sm font-medium">
            🇮🇳 Built for independent Indian supermarkets
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
          className="text-5xl sm:text-6xl lg:text-7xl font-heading font-bold text-slate mb-6 leading-tight"
        >
          Your Local Store,
          <br />
          <span className="bg-gradient-to-r from-sage to-lavender bg-clip-text text-transparent">
            Now Online
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
          className="text-lg sm:text-xl text-grey max-w-2xl mx-auto mb-10"
        >
          Go online in minutes with WhatsApp orders, UPI-ready workflows, delivery
          slots, and daily catalog control built for kirana-style operations.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Link to="/supermarket/register">
            <Button
              size="lg"
              className="bg-sage hover:bg-sage-dark text-white rounded-full px-8 py-6 text-base font-medium shadow-lg shadow-sage/25 hover:shadow-xl hover:shadow-sage/30 transition-all"
            >
              Start Your Free Store
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <Link to="/store/lakshmi-super-stores">
            <Button
              size="lg"
              variant="outline"
              className="rounded-full px-8 py-6 text-base font-medium border-2"
            >
              See Demo Store
            </Button>
          </Link>
        </motion.div>

        {/* Floating Dock */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: 'easeOut' }}
          className="flex justify-center"
        >
          <div className="inline-flex items-center gap-2 sm:gap-4 bg-white/80 backdrop-blur-xl rounded-full px-4 sm:px-6 py-3 shadow-soft border border-white/50">
            {categories.map((cat, index) => (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                whileHover={{ scale: 1.2, y: -5 }}
                className="group relative cursor-pointer"
              >
                <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl sm:text-3xl shadow-lg transition-transform`}>
                  {cat.icon}
                </div>
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs font-medium text-slate opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {cat.label}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7, ease: 'easeOut' }}
          className="mt-20 grid grid-cols-3 gap-8 max-w-2xl mx-auto"
        >
          {[
            { value: '500+', label: 'Active Stores' },
            { value: '50K+', label: 'Products Listed' },
            { value: '100K+', label: 'Orders Delivered' },
          ].map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-2xl sm:text-3xl font-heading font-bold text-sage">
                {stat.value}
              </div>
              <div className="text-sm text-grey">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// Features Section
function FeaturesSection() {
  const features = [
    {
      icon: <Store className="w-6 h-6" />,
      title: 'Your Own Store Link',
      description: 'Get a personalized link for your supermarket. Share it with customers and start receiving orders instantly.',
      color: 'from-sage to-mint',
    },
    {
      icon: <ShoppingBag className="w-6 h-6" />,
      title: 'Shared Product Database',
      description: 'Access thousands of pre-loaded products with images. Just set your price and start selling.',
      color: 'from-lavender to-purple-400',
    },
    {
      icon: <MessageCircle className="w-6 h-6" />,
      title: 'WhatsApp Orders',
      description: 'Take orders over WhatsApp while supporting UPI, COD, and khata/pay-later flows.',
      color: 'from-coral to-orange-400',
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: '10-Minute Setup',
      description: 'Set up your shop profile, delivery rules, payment options, and start receiving orders fast.',
      color: 'from-gold to-yellow-400',
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Secure & Reliable',
      description: 'Your data is safe with us. We use industry-standard security to protect your business information.',
      color: 'from-blue-400 to-cyan-400',
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Grow Your Business',
      description: 'Track low stock, manage staff handoffs, and optimize slots to serve more neighbourhood orders.',
      color: 'from-rose-400 to-pink-400',
    },
  ];

  return (
    <section id="features" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <Badge className="mb-4 bg-sage/10 text-sage border-sage/20">
            Features
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-slate mb-4">
            Everything You Need to Sell Online
          </h2>
          <p className="text-lg text-grey max-w-2xl mx-auto">
            Grocto provides all the tools you need to take your supermarket online,
            without the technical complexity.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="group p-8 rounded-3xl bg-sand/50 hover:bg-white border border-transparent hover:border-sage/20 transition-all duration-300 hover:shadow-soft"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-heading font-semibold text-slate mb-3">
                {feature.title}
              </h3>
              <p className="text-grey leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// How It Works Section
function HowItWorksSection() {
  const steps = [
    {
      number: '01',
      title: 'Create Your Account',
      description: 'Sign up in seconds with your email. No credit card required.',
      icon: <CheckCircle2 className="w-5 h-5" />,
    },
    {
      number: '02',
      title: 'Customize Your Store',
      description: 'Add your logo, WhatsApp number, and store details. Choose your theme color.',
      icon: <Store className="w-5 h-5" />,
    },
    {
      number: '03',
      title: 'Add Your Products',
      description: 'Choose from our shared database or add your own products with images and prices.',
      icon: <ShoppingBag className="w-5 h-5" />,
    },
    {
      number: '04',
      title: 'Start Receiving Orders',
      description: 'Share your store link. Customers add items to cart and send orders via WhatsApp.',
      icon: <MessageCircle className="w-5 h-5" />,
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-sand/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <Badge className="mb-4 bg-lavender/10 text-lavender border-lavender/20">
            How It Works
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-slate mb-4">
            Get Started in 4 Simple Steps
          </h2>
          <p className="text-lg text-grey max-w-2xl mx-auto">
            From signup to your first order, the process takes less than 10 minutes.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative"
            >
              <div className="text-6xl font-heading font-bold text-sage/10 mb-4">
                {step.number}
              </div>
              <div className="w-12 h-12 rounded-xl bg-sage/10 flex items-center justify-center text-sage mb-4">
                {step.icon}
              </div>
              <h3 className="text-lg font-heading font-semibold text-slate mb-2">
                {step.title}
              </h3>
              <p className="text-grey text-sm leading-relaxed">
                {step.description}
              </p>
              
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-full w-full h-px bg-gradient-to-r from-sage/30 to-transparent" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Testimonials Section
function TestimonialsSection() {
  const testimonials = [
    {
      quote: "Grocto helped me go online in 10 minutes. My customers love the ease of ordering through WhatsApp.",
      author: "Priya Sharma",
      role: "Owner, GreenLeaf Mart",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100",
      rating: 5,
    },
    {
      quote: "The shared product database saved me hours of work. I just set my prices and started selling.",
      author: "Raj Patel",
      role: "Owner, Fresh Basket",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
      rating: 5,
    },
    {
      quote: "No complicated payment setups. Just simple, straightforward ordering. Exactly what we needed.",
      author: "Anita Desai",
      role: "Owner, Daily Needs Store",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100",
      rating: 5,
    },
  ];

  return (
    <section id="testimonials" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <Badge className="mb-4 bg-coral/10 text-coral border-coral/20">
            Testimonials
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-slate mb-4">
            Loved by Store Owners
          </h2>
          <p className="text-lg text-grey max-w-2xl mx-auto">
            See what supermarket owners are saying about Grocto.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="p-8 rounded-3xl bg-gradient-to-br from-sand/50 to-white border border-sage/10 hover:shadow-soft transition-all"
            >
              {/* Stars */}
              <div className="flex gap-1 mb-6">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-gold text-gold" />
                ))}
              </div>

              {/* Quote */}
              <p className="text-slate leading-relaxed mb-6 font-serif italic text-lg">
                "{testimonial.quote}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-4">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.author}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <div className="font-semibold text-slate">
                    {testimonial.author}
                  </div>
                  <div className="text-sm text-grey">{testimonial.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Pricing Section
function PricingSection() {
  const plans = [
    {
      name: 'Starter',
      price: 'Free',
      period: 'forever',
      description: 'Perfect for small stores just getting started',
      features: [
        'Up to 50 products',
        'Basic store customization',
        'WhatsApp orders',
        'Order management',
        'Basic analytics',
      ],
      cta: 'Get Started Free',
      popular: false,
    },
    {
      name: 'Pro',
      price: '₹1499',
      period: '/month',
      description: 'For growing stores with more products',
      features: [
        'Unlimited products',
        'Advanced customization',
        'Priority support',
        'Advanced analytics',
        'Multiple staff accounts',
        'Custom domain',
      ],
      cta: 'Start Pro Trial',
      popular: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      description: 'For chains and large supermarkets',
      features: [
        'Everything in Pro',
        'Multiple store locations',
        'API access',
        'Dedicated support',
        'Custom integrations',
        'SLA guarantee',
      ],
      cta: 'Contact Sales',
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="py-24 bg-sand/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <Badge className="mb-4 bg-gold/10 text-gold border-gold/20">
            Pricing
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-slate mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-grey max-w-2xl mx-auto">
            Start free and scale as your business grows. No hidden fees.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative p-8 rounded-3xl ${
                plan.popular
                  ? 'bg-sage text-white shadow-xl shadow-sage/25'
                  : 'bg-white border border-gray-100'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-coral text-white border-0 px-4 py-1">
                    Most Popular
                  </Badge>
                </div>
              )}

              <div className="mb-6">
                <h3 className={`text-xl font-heading font-semibold mb-2 ${
                  plan.popular ? 'text-white' : 'text-slate'
                }`}>
                  {plan.name}
                </h3>
                <p className={`text-sm ${plan.popular ? 'text-white/80' : 'text-grey'}`}>
                  {plan.description}
                </p>
              </div>

              <div className="mb-6">
                <span className={`text-4xl font-heading font-bold ${
                  plan.popular ? 'text-white' : 'text-slate'
                }`}>
                  {plan.price}
                </span>
                <span className={plan.popular ? 'text-white/80' : 'text-grey'}>
                  {plan.period}
                </span>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <CheckCircle2 className={`w-5 h-5 ${
                      plan.popular ? 'text-white' : 'text-sage'
                    }`} />
                    <span className={`text-sm ${
                      plan.popular ? 'text-white/90' : 'text-grey'
                    }`}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                className={`w-full rounded-full py-6 ${
                  plan.popular
                    ? 'bg-white text-sage hover:bg-white/90'
                    : 'bg-sage text-white hover:bg-sage-dark'
                }`}
              >
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// CTA Section
function CTASection() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-sage to-mint p-12 lg:p-20 text-center"
        >
          {/* Background Decoration */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
          </div>

          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-white mb-6">
              Ready to Take Your Store Online?
            </h2>
            <p className="text-lg text-white/80 max-w-2xl mx-auto mb-10">
              Join Indian supermarkets already using Grocto to manage orders, delivery,
              payments, and customer communication in one workflow.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/supermarket/register">
                <Button
                  size="lg"
                  className="bg-white text-sage hover:bg-white/90 rounded-full px-8 py-6 text-base font-medium"
                >
                  Create Free Account
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/store/lakshmi-super-stores">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-2 border-white text-white hover:bg-white/10 rounded-full px-8 py-6 text-base font-medium"
                >
                  View Demo Store
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// Footer
function Footer() {
  const links = {
    Product: ['Features', 'Pricing', 'Integrations', 'Changelog'],
    Company: ['About', 'Blog', 'Careers', 'Press'],
    Resources: ['Documentation', 'Help Center', 'Community', 'Contact'],
    Legal: ['Privacy', 'Terms', 'Security', 'Cookies'],
  };

  return (
    <footer className="bg-slate text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-sage flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-heading font-semibold">Grocto</span>
            </Link>
            <p className="text-white/60 mb-6 max-w-sm">
              Built for local Indian retail. Helping supermarkets run online operations
              without heavy setup or tech overhead.
            </p>
            <div className="flex gap-4">
              {['Twitter', 'LinkedIn', 'Instagram'].map((social) => (
                <a
                  key={social}
                  href="#"
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-sage transition-colors"
                >
                  <span className="text-xs">{social[0]}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 className="font-semibold mb-4">{category}</h4>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-white/60 hover:text-sage transition-colors"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/60 text-sm">
            © 2026 Grocto. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/superadmin/login" className="text-white/40 hover:text-white/60 text-sm transition-colors">
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Main Landing Page
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-sand font-body">
      <Navigation />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <PricingSection />
      <CTASection />
      <Footer />
    </div>
  );
}
