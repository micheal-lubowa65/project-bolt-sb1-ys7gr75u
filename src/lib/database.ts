import { supabase } from './supabase';

export interface Contact {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  created_at?: string;
}

export interface MessageOfHope {
  id?: string;
  name: string;
  email?: string;
  message: string;
  message_type?: string; // 'Donor' | 'Beneficiary'
  display?: boolean;
  created_at?: string;
}

export type DonationFrequency = 'one_time' | 'monthly';
export type DonationPaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Donation {
  id?: string;
  donor_name: string;
  donor_email: string;
  amount: number;
  tier: string;
  message?: string;
  payment_status?: DonationPaymentStatus;
  currency?: string;
  frequency?: DonationFrequency;
  stripe_checkout_session_id?: string | null;
  stripe_payment_intent_id?: string | null;
  stripe_subscription_id?: string | null;
  stripe_invoice_id?: string | null;
  receipt_url?: string | null;
  hosted_invoice_url?: string | null;
  invoice_pdf_url?: string | null;
  last_reminder_at?: string | null;
  reminder_count?: number;
  paid_at?: string | null;
  created_at?: string;
}

export interface CreateDonationCheckoutInput {
  donor_name: string;
  donor_email: string;
  amount: number;
  tier: string;
  message?: string;
  frequency: DonationFrequency;
}

export interface Blog {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image_url?: string;
  is_published?: boolean;
  created_at?: string;
  updated_at?: string;
}

export async function submitContact(contact: Omit<Contact, 'id' | 'created_at'>) {
  if (!contact.name?.trim()) {
    throw new Error('Name is required');
  }
  if (!contact.email?.trim()) {
    throw new Error('Email is required');
  }
  if (!contact.subject?.trim()) {
    throw new Error('Subject is required');
  }
  if (!contact.message?.trim()) {
    throw new Error('Message is required');
  }

  const insertData: Record<string, string> = {
    name: contact.name.trim(),
    email: contact.email.trim(),
    subject: contact.subject.trim(),
    message: contact.message.trim()
  };

  if (contact.phone?.trim()) {
    insertData.phone = contact.phone.trim();
  }

  const { error } = await supabase
    .from('contacts')
    .insert([insertData]);

  if (error) {
    console.error('Supabase contact insert error details:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    });
    throw new Error(error.message || 'Failed to submit contact form');
  }
  return { success: true };
}

export async function submitMessageOfHope(message: Omit<MessageOfHope, 'id' | 'created_at'>) {
  if (!message.name?.trim()) {
    throw new Error('Name is required');
  }
  if (!message.message?.trim()) {
    throw new Error('Message is required');
  }

  const insertData: Record<string, string> = {
    name: message.name.trim(),
    message: message.message.trim()
  };

  if (message.email?.trim()) {
    insertData.email = message.email.trim();
  }
  if (message.message_type?.trim()) {
    insertData.message_type = message.message_type.trim();
  }

  // Approval is controlled by admins in the database.

  const { error } = await supabase
    .from('messages_of_hope')
    .insert([insertData]);

  if (error) {
    console.error('Supabase message insert error details:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    });
    throw new Error(error.message || 'Failed to submit message of hope');
  }
  return { success: true };
}

/** Starts Stripe Checkout (one-time or monthly). Does not write to donations — webhook does. */
export async function createDonationCheckout(donation: CreateDonationCheckoutInput) {
  if (!donation.donor_name?.trim()) {
    throw new Error('Donor name is required');
  }
  if (!donation.donor_email?.trim()) {
    throw new Error('Donor email is required');
  }
  if (!donation.amount || donation.amount <= 0) {
    throw new Error('Valid donation amount is required');
  }
  if (!donation.tier?.trim()) {
    throw new Error('Donation tier is required');
  }
  if (donation.frequency !== 'one_time' && donation.frequency !== 'monthly') {
    throw new Error('Invalid donation frequency');
  }

  const { data, error } = await supabase.functions.invoke('create-donation-checkout', {
    body: {
      donor_name: donation.donor_name.trim(),
      donor_email: donation.donor_email.trim(),
      amount: donation.amount,
      tier: donation.tier.trim(),
      message: donation.message?.trim() || undefined,
      frequency: donation.frequency,
    },
  });

  if (error) {
    console.error('create-donation-checkout error:', error);
    throw new Error(error.message || 'Failed to start secure checkout');
  }

  const url = (data as { url?: string; error?: string } | null)?.url;
  const remoteError = (data as { error?: string } | null)?.error;
  if (remoteError) {
    throw new Error(remoteError);
  }
  if (!url) {
    throw new Error('Checkout URL was not returned');
  }

  return { url };
}

export async function getPublishedBlogs() {
  const { data, error } = await supabase
    .from('blogs')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Blog[];
}

export async function getBlogBySlug(slug: string) {
  const { data, error } = await supabase
    .from('blogs')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) throw error;
  return data as Blog | null;
}

export async function createBlog(blog: Omit<Blog, 'id' | 'updated_at'>) {
  if (!blog.title?.trim()) {
    throw new Error('Blog title is required');
  }
  if (!blog.slug?.trim()) {
    throw new Error('Blog slug is required');
  }
  if (!blog.excerpt?.trim()) {
    throw new Error('Blog excerpt is required');
  }
  if (!blog.content?.trim()) {
    throw new Error('Blog content is required');
  }

  const insertData: Record<string, string | boolean> = {
    title: blog.title.trim(),
    slug: blog.slug.trim(),
    excerpt: blog.excerpt.trim(),
    content: blog.content.trim(),
    is_published: blog.is_published ?? true
  };

  if (blog.image_url?.trim()) {
    insertData.image_url = blog.image_url.trim();
  }

  if (blog.created_at) {
    insertData.created_at = blog.created_at;
  }

  const { data, error } = await supabase
    .from('blogs')
    .insert([insertData])
    .select()
    .maybeSingle();

  if (error) {
    console.error('Supabase blog insert error:', error);
    throw new Error(error.message || 'Failed to create blog post');
  }
  return data;
}

export async function uploadBlogImage(file: File): Promise<string> {
  // Validate file is an image
  if (!file.type.startsWith('image/')) {
    throw new Error('File must be an image');
  }

  // Generate unique filename with UUID and preserve extension
  const fileExt = file.name.split('.').pop();
  const fileName = `${crypto.randomUUID()}.${fileExt}`;

  // Upload to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from('blog_images')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) {
    console.error('Supabase storage upload error:', uploadError);
    throw new Error(uploadError.message || 'Failed to upload image');
  }

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('blog_images')
    .getPublicUrl(fileName);

  if (!urlData?.publicUrl) {
    throw new Error('Failed to get public URL for uploaded image');
  }

  return urlData.publicUrl;
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function getAllContacts() {
  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Contact[];
}

export async function getAllMessagesOfHope(onlyDisplayed = false) {
  if (onlyDisplayed) {
    const { data, error } = await supabase.rpc('get_public_messages_of_hope');
    if (error) throw error;
    return data as MessageOfHope[];
  }
  let query = supabase
    .from('messages_of_hope')
    .select('*')
    .order('created_at', { ascending: false });

  if (onlyDisplayed) {
    query = query.eq('display', true) as any;
  }

  const { data, error } = await query;

  if (error) throw error;
  return data as MessageOfHope[];
}

export async function updateMessageDisplay(id: string, display: boolean) {
  const { data, error } = await supabase
    .from('messages_of_hope')
    .update({ display })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Supabase update message display error:', error);
    throw new Error(error.message || 'Failed to update message display');
  }
  return data as MessageOfHope;
}

export async function getAllDonations() {
  const { data, error } = await supabase
    .from('donations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Donation[];
}

export async function getAllBlogs() {
  const { data, error } = await supabase
    .from('blogs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Blog[];
}

export async function updateBlog(id: string, blog: Partial<Omit<Blog, 'id'>>) {
  const updateData: Record<string, string | boolean> = {};

  if (blog.title !== undefined) updateData.title = blog.title.trim();
  if (blog.slug !== undefined) updateData.slug = blog.slug.trim();
  if (blog.excerpt !== undefined) updateData.excerpt = blog.excerpt.trim();
  if (blog.content !== undefined) updateData.content = blog.content.trim();
  if (blog.image_url !== undefined) updateData.image_url = blog.image_url.trim();
  if (blog.is_published !== undefined) updateData.is_published = blog.is_published;
  if (blog.created_at !== undefined) updateData.created_at = blog.created_at;

  const { data, error } = await supabase
    .from('blogs')
    .update(updateData)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Supabase blog update error:', error);
    throw new Error(error.message || 'Failed to update blog post');
  }
  return data;
}

export async function deleteBlog(id: string) {
  const { error } = await supabase
    .from('blogs')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Supabase blog delete error:', error);
    throw new Error(error.message || 'Failed to delete blog post');
  }
}

export { generateSlug };
