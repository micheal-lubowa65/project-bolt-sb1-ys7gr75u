import { useState, useEffect } from 'react';
import { PenSquare, Loader2, CheckCircle, ArrowLeft, LogOut, Trash2, Edit, Plus, X, Database } from 'lucide-react';
import Button from '../components/Button';
import {
  createBlog,
  generateSlug,
  getAllContacts,
  getAllMessagesOfHope,
  updateMessageDisplay,
  getAllDonations,
  getAllBlogs,
  updateBlog,
  deleteBlog,
  uploadBlogImage,
  Contact,
  MessageOfHope,
  Donation,
  Blog
} from '../lib/database';
import { useAuth } from '../contexts/AuthContext';

interface AdminBlogProps {
  onNavigate: (page: string) => void;
}

type ViewMode = 'dashboard' | 'create' | 'edit';
type ActiveTab = 'contacts' | 'messages' | 'donations' | 'blogs';

export default function AdminBlog({ onNavigate }: AdminBlogProps) {
  const { user, loading, signOut, isAdmin, adminLoading } = useAuth();

  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [activeTab, setActiveTab] = useState<ActiveTab>('contacts');

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [messages, setMessages] = useState<MessageOfHope[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);

  const [dataLoading, setDataLoading] = useState(true);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    image_url: '',
    created_at: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [generatedSlug, setGeneratedSlug] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      onNavigate('login');
    }
  }, [user, loading, onNavigate]);

  useEffect(() => {
    if (user && isAdmin && !adminLoading) {
      loadAllData();
    }
  }, [user, isAdmin, adminLoading]);

  const loadAllData = async () => {
    setDataLoading(true);
    try {
      const [contactsData, messagesData, donationsData, blogsData] = await Promise.all([
        getAllContacts(),
        getAllMessagesOfHope(),
        getAllDonations(),
        getAllBlogs()
      ]);
      setContacts(contactsData);
      setMessages(messagesData);
      setDonations(donationsData);
      setBlogs(blogsData);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setDataLoading(false);
    }
  };

  const handleToggleDisplay = async (id: string, checked: boolean) => {
    try {
      await updateMessageDisplay(id, checked);
      // update local state
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, display: checked } : m)));
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 2000);
    } catch (error) {
      console.error('Failed to update display flag', error);
      setSubmitError(error instanceof Error ? error.message : 'Failed to update');
      setTimeout(() => setSubmitError(''), 4000);
    }
  };

  const handleTitleChange = (value: string) => {
    setFormData({ ...formData, title: value });
    setGeneratedSlug(generateSlug(value));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate it's an image
      if (!file.type.startsWith('image/')) {
        setSubmitError('Please select a valid image file');
        setTimeout(() => setSubmitError(''), 3000);
        return;
      }
      setSelectedImage(file);
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleCreateBlog = () => {
    setViewMode('create');
    setEditingBlog(null);
    setFormData({
      title: '',
      excerpt: '',
      content: '',
      image_url: '',
      created_at: '',
    });
    setGeneratedSlug('');
    setSelectedImage(null);
    setImagePreview('');
  };

  const handleEditBlog = (blog: Blog) => {
    setEditingBlog(blog);

    const toLocalInputValue = (dateString?: string) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
        date.getHours()
      )}:${pad(date.getMinutes())}`;
    };

    setFormData({
      title: blog.title,
      excerpt: blog.excerpt,
      content: blog.content,
      image_url: blog.image_url || '',
      created_at: toLocalInputValue(blog.created_at),
    });
    setGeneratedSlug(blog.slug);
    setSelectedImage(null);
    setImagePreview(blog.image_url || '');
    setViewMode('edit');
  };

  const handleDeleteBlog = async (id: string) => {
    if (!confirm('Are you sure you want to delete this blog post?')) {
      return;
    }

    try {
      await deleteBlog(id);
      await loadAllData();
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (error) {
      console.error('Delete error:', error);
      setSubmitError(error instanceof Error ? error.message : 'Failed to delete blog');
      setTimeout(() => setSubmitError(''), 5000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setSubmitError('Please enter a title.');
      return;
    }

    if (!formData.excerpt.trim()) {
      setSubmitError('Please enter an excerpt.');
      return;
    }

    if (!formData.content.trim()) {
      setSubmitError('Please enter the blog content.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      let imageUrl = formData.image_url;

      // Upload image if a new file was selected
      if (selectedImage) {
        try {
          imageUrl = await uploadBlogImage(selectedImage);
        } catch (uploadError) {
          throw new Error(
            uploadError instanceof Error
              ? `Image upload failed: ${uploadError.message}`
              : 'Failed to upload image'
          );
        }
      }

      const createdAtIso = formData.created_at
        ? new Date(formData.created_at).toISOString()
        : undefined;

      if (viewMode === 'edit' && editingBlog) {
        await updateBlog(editingBlog.id!, {
          title: formData.title,
          slug: generatedSlug || generateSlug(formData.title),
          excerpt: formData.excerpt,
          content: formData.content,
          image_url: imageUrl || undefined,
          is_published: true,
          created_at: createdAtIso,
        });
      } else {
        await createBlog({
          title: formData.title,
          slug: generatedSlug || generateSlug(formData.title),
          excerpt: formData.excerpt,
          content: formData.content,
          image_url: imageUrl || undefined,
          is_published: true,
          created_at: createdAtIso,
        });
      }

      setSubmitSuccess(true);
      setFormData({ title: '', excerpt: '', content: '', image_url: '', created_at: '' });
      setGeneratedSlug('');
      setSelectedImage(null);
      setImagePreview('');
      await loadAllData();

      setTimeout(() => {
        setSubmitSuccess(false);
        setViewMode('dashboard');
        setActiveTab('blogs');
      }, 2000);
    } catch (error) {
      console.error('Blog submission error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to save blog post. Please try again.';
      setSubmitError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      onNavigate('home');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (loading || adminLoading) {
    return (
      <div className="min-h-screen pt-20 bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0047AB]" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!isAdmin) {
    return <div className="min-h-screen pt-32 px-4 text-center"><h1 className="text-3xl font-bold mb-4">Admin access required</h1><p>Your account is not approved to access this dashboard.</p><Button onClick={handleLogout} variant="primary">Sign out</Button></div>;
  }

  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <div className="min-h-screen pt-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={() => setViewMode('dashboard')}
              className="flex items-center gap-2 text-[#0047AB] hover:text-[#FFD700] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-[#0047AB] rounded-lg p-3">
                <PenSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#0047AB]">
                  {viewMode === 'edit' ? 'Edit Blog Post' : 'Create New Blog Post'}
                </h1>
                <p className="text-gray-600 text-sm">Admin access only</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Blog Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter the blog post title"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                />
                {generatedSlug && (
                  <p className="text-sm text-gray-500 mt-1">
                    URL slug: <span className="font-mono text-[#0047AB]">{generatedSlug}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Excerpt / Summary *
                </label>
                <textarea
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  placeholder="Write a brief summary that will appear in the blog list..."
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Blog Content *
                </label>
                <p className="text-sm text-gray-500 mb-2">
                  Use ## for headings, - for bullet points, and **text** for bold text
                </p>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Write your full blog content here..."
                  rows={15}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none resize-y font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Featured Image (optional)
                </label>
                <div className="space-y-3">
                  {imagePreview && (
                    <div className="relative inline-block">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-w-xs max-h-48 rounded-lg border-2 border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedImage(null);
                          setImagePreview('');
                          setFormData({ ...formData, image_url: '' });
                        }}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                        title="Remove image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#0047AB] file:text-white hover:file:bg-[#003380] file:cursor-pointer"
                  />
                  <p className="text-xs text-gray-500">
                    Upload an image file (JPG, PNG, WebP, etc.). The image will be uploaded to Supabase Storage.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Blog Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  value={formData.created_at}
                  onChange={(e) => setFormData({ ...formData, created_at: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This controls the blog&apos;s published date (used for ordering and display).
                </p>
              </div>

              {submitSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Blog post {viewMode === 'edit' ? 'updated' : 'created'} successfully!
                </div>
              )}

              {submitError && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
                  {submitError}
                </div>
              )}

              <Button
                type="submit"
                variant="secondary"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                ) : (
                  <PenSquare className="w-5 h-5 mr-2" />
                )}
                {isSubmitting ? 'Saving...' : viewMode === 'edit' ? 'Update Blog Post' : 'Publish Blog Post'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-[#0047AB] rounded-lg p-2 md:p-3">
              <Database className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-3xl font-bold text-[#0047AB]">Admin Dashboard</h1>
              <p className="text-sm md:text-base text-gray-600">Manage all data and content</p>
            </div>
          </div>
          <div className="flex gap-2 md:gap-4 w-full md:w-auto">
            <Button
              onClick={handleCreateBlog}
              variant="secondary"
              className="flex items-center gap-2 flex-1 md:flex-initial text-sm md:text-base whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Create New Blog</span>
              <span className="sm:hidden">Create Blog</span>
            </Button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 md:px-4 py-2 text-gray-600 hover:text-red-600 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </div>

        {submitSuccess && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Action completed successfully!
          </div>
        )}

        {submitError && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
            {submitError}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="flex overflow-x-auto border-b border-gray-200 scrollbar-hide">
            <button
              onClick={() => setActiveTab('contacts')}
              className={`flex-1 md:flex-1 px-3 md:px-6 py-4 font-semibold transition-colors whitespace-nowrap text-sm md:text-base ${activeTab === 'contacts'
                ? 'bg-[#0047AB] text-white'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              Contacts ({contacts.length})
            </button>
            <button
              onClick={() => setActiveTab('messages')}
              className={`flex-1 md:flex-1 px-3 md:px-6 py-4 font-semibold transition-colors whitespace-nowrap text-sm md:text-base ${activeTab === 'messages'
                ? 'bg-[#0047AB] text-white'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              Messages of Hope ({messages.length})
            </button>
            <button
              onClick={() => setActiveTab('donations')}
              className={`flex-1 md:flex-1 px-3 md:px-6 py-4 font-semibold transition-colors whitespace-nowrap text-sm md:text-base ${activeTab === 'donations'
                ? 'bg-[#0047AB] text-white'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              Donations ({donations.length})
            </button>
            <button
              onClick={() => setActiveTab('blogs')}
              className={`flex-1 md:flex-1 px-3 md:px-6 py-4 font-semibold transition-colors whitespace-nowrap text-sm md:text-base ${activeTab === 'blogs'
                ? 'bg-[#0047AB] text-white'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              Blogs ({blogs.length})
            </button>
          </div>

          <div className="p-6">
            {dataLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#0047AB]" />
              </div>
            ) : (
              <>
                {activeTab === 'contacts' && (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Subject</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Message</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {contacts.map((contact) => (
                          <tr key={contact.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">{contact.name}</td>
                            <td className="py-3 px-4">{contact.email}</td>
                            <td className="py-3 px-4">{contact.phone || 'N/A'}</td>
                            <td className="py-3 px-4">{contact.subject}</td>
                            <td className="py-3 px-4 max-w-xs truncate">{contact.message}</td>
                            <td className="py-3 px-4 text-sm text-gray-600">{formatDate(contact.created_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {contacts.length === 0 && (
                      <div className="text-center py-12 text-gray-500">No contacts yet</div>
                    )}
                  </div>
                )}

                {activeTab === 'messages' && (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Message</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Display</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {messages.map((message) => (
                          <tr key={message.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">{message.name}</td>
                            <td className="py-3 px-4">{message.email || 'N/A'}</td>
                            <td className="py-3 px-4">{message.message_type || 'N/A'}</td>
                            <td className="py-3 px-4 max-w-md">{message.message}</td>
                            <td className="py-3 px-4">
                              <input
                                type="checkbox"
                                checked={!!message.display}
                                onChange={(e) => handleToggleDisplay(message.id!, e.target.checked)}
                                className="w-4 h-4"
                              />
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-600">{formatDate(message.created_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {messages.length === 0 && (
                      <div className="text-center py-12 text-gray-500">No messages yet</div>
                    )}
                  </div>
                )}

                {activeTab === 'donations' && (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Donor Name</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Amount</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Frequency</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Tier</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Stripe Session</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Docs</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Message</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {donations.map((donation) => (
                          <tr key={donation.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">{donation.donor_name}</td>
                            <td className="py-3 px-4">{donation.donor_email}</td>
                            <td className="py-3 px-4 font-semibold text-green-600">
                              ${donation.amount.toLocaleString()}
                              {donation.frequency === 'monthly' ? '/mo' : ''}
                            </td>
                            <td className="py-3 px-4 capitalize">
                              {(donation.frequency || 'one_time').replace('_', '-')}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex px-2 py-1 rounded text-xs font-semibold ${
                                  donation.payment_status === 'paid'
                                    ? 'bg-green-100 text-green-800'
                                    : donation.payment_status === 'failed'
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-gray-100 text-gray-700'
                                }`}
                              >
                                {donation.payment_status || 'pending'}
                              </span>
                              {(donation.reminder_count || 0) > 0 && (
                                <div className="text-xs text-amber-700 mt-1">
                                  Reminders: {donation.reminder_count}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4">{donation.tier}</td>
                            <td className="py-3 px-4 text-xs font-mono max-w-[140px] truncate" title={donation.stripe_checkout_session_id || donation.stripe_subscription_id || ''}>
                              {donation.stripe_checkout_session_id || donation.stripe_subscription_id || '—'}
                            </td>
                            <td className="py-3 px-4 text-xs space-y-1">
                              {donation.receipt_url && (
                                <a className="block text-[#0047AB] underline" href={donation.receipt_url} target="_blank" rel="noreferrer">
                                  Receipt
                                </a>
                              )}
                              {donation.hosted_invoice_url && (
                                <a className="block text-[#0047AB] underline" href={donation.hosted_invoice_url} target="_blank" rel="noreferrer">
                                  Invoice
                                </a>
                              )}
                              {donation.invoice_pdf_url && (
                                <a className="block text-[#0047AB] underline" href={donation.invoice_pdf_url} target="_blank" rel="noreferrer">
                                  PDF
                                </a>
                              )}
                              {!donation.receipt_url && !donation.hosted_invoice_url && !donation.invoice_pdf_url && '—'}
                            </td>
                            <td className="py-3 px-4 max-w-xs truncate">{donation.message || 'N/A'}</td>
                            <td className="py-3 px-4 text-sm text-gray-600">{formatDate(donation.paid_at || donation.created_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {donations.length === 0 && (
                      <div className="text-center py-12 text-gray-500">No donations yet</div>
                    )}
                  </div>
                )}

                {activeTab === 'blogs' && (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Title</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Slug</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Published</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {blogs.map((blog) => (
                          <tr key={blog.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4 font-medium">{blog.title}</td>
                            <td className="py-3 px-4 text-sm text-gray-600 font-mono">{blog.slug}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${blog.is_published
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                                }`}>
                                {blog.is_published ? 'Published' : 'Draft'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-600">{formatDate(blog.created_at)}</td>
                            <td className="py-3 px-4">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleEditBlog(blog)}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteBlog(blog.id!)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {blogs.length === 0 && (
                      <div className="text-center py-12 text-gray-500">No blogs yet</div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
