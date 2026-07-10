import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

// Public pages
import Home from "./pages/Home";
import About from "./pages/About";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Services from "./pages/Services";
import Projects from "./pages/Projects";
import Blog from "./pages/Blog";
import BlogDetail from "./pages/BlogDetail";
import Quote from "./pages/Quote";
import Contact from "./pages/Contact";

// Admin pages
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminProductForm from "./pages/admin/AdminProductForm";
import { AdminBlogList, AdminBlogForm } from "./pages/admin/AdminBlog";
import AdminGallery from "./pages/admin/AdminGallery";
import AdminTestimonials from "./pages/admin/AdminTestimonials";
import { AdminQuotesList, AdminQuoteDetail } from "./pages/admin/AdminQuotes";
import { AdminInquiriesList, AdminInquiryDetail } from "./pages/admin/AdminInquiries";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminLogin from "./pages/AdminLogin";
import AdminManagement from "./pages/admin/AdminManagement";

function AdminRoutes() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/products" component={AdminProducts} />
        <Route path="/admin/products/new" component={() => <AdminProductForm />} />
        <Route path="/admin/products/:id/edit">{(params) => <AdminProductForm id={params.id} />}</Route>
        <Route path="/admin/blog" component={AdminBlogList} />
        <Route path="/admin/blog/new" component={() => <AdminBlogForm />} />
        <Route path="/admin/blog/:id/edit">{(params) => <AdminBlogForm id={params.id} />}</Route>
        <Route path="/admin/gallery" component={AdminGallery} />
        <Route path="/admin/testimonials" component={AdminTestimonials} />
        <Route path="/admin/quotes" component={AdminQuotesList} />
        <Route path="/admin/quotes/:id" component={AdminQuoteDetail} />
        <Route path="/admin/inquiries" component={AdminInquiriesList} />
        <Route path="/admin/inquiries/:id" component={AdminInquiryDetail} />
        <Route path="/admin/users" component={AdminUsers} />
        <Route path="/admin/settings" component={AdminSettings} />
        <Route path="/admin/management" component={AdminManagement} />
        <Route component={NotFound} />
      </Switch>
    </AdminLayout>
  );
}

function PublicRoutes() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />
      <Route path="/products" component={Products} />
      <Route path="/products/:slug" component={ProductDetail} />
      <Route path="/services" component={Services} />
      <Route path="/projects" component={Projects} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogDetail} />
      <Route path="/quote" component={Quote} />
      <Route path="/contact" component={Contact} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/admin-login" component={AdminLogin} />
      <Route path="/admin/*?" component={AdminRoutes} />
      <Route component={PublicRoutes} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable={true}>
        <TooltipProvider>
          <Toaster richColors position="top-right" />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
