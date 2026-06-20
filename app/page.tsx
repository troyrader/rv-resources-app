'use client';

import { useEffect, useState } from 'react';
import { supabase } from './supabase';

type Resource = {
  id: string;
  title: string;
  description: string | null;
  url: string | null;
  category: string | null;
  tags: string[] | null;
  status: string;
};

export default function Home() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    url: '',
    category: '',
  });

  useEffect(() => {
    fetchResources();
  }, []);

  async function fetchResources() {
    setLoading(true);
    setError(null);
    console.log("Fetching from Supabase...");

    const { data, error: fetchError } = await supabase
      .from('resources')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (fetchError) {
      console.error('Supabase Error:', fetchError);
      setError(fetchError.message);
    } else {
      console.log('Data received:', data?.length || 0, 'resources');
      setResources(data || []);
    }
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newResource.title) return;

    const { error } = await supabase
      .from('resources')
      .insert({
        title: newResource.title,
        description: newResource.description || null,
        url: newResource.url || null,
        category: newResource.category || null,
        status: 'pending',
        submitted_by: 'anonymous',
      });

    if (error) {
      alert('Error submitting: ' + error.message);
    } else {
      alert('Thank you! Your resource has been submitted for review.');
      setNewResource({ title: '', description: '', url: '', category: '' });
      fetchResources();
    }
  }

  const categories = Array.from(new Set(resources.map(r => r.category).filter(Boolean)));

  const filteredResources = resources.filter(resource => {
    const matchesSearch = 
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (resource.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    
    const matchesCategory = !selectedCategory || resource.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* App-like Header */}
        <div className="sticky top-0 bg-white border-b pb-4 mb-6 z-10">
          <h1 className="text-3xl font-bold text-gray-900 text-center">RV Resources</h1>
          <p className="text-center text-gray-500 text-sm mt-1">Your all-in-one RV toolkit</p>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-3 mb-8">
          <button 
            onClick={fetchResources}
            className="flex-1 bg-blue-600 text-white py-3 rounded-2xl font-medium active:bg-blue-700 transition"
          >
            🔄 Refresh
          </button>
          <button 
            onClick={() => window.scrollTo({ top: 800, behavior: 'smooth' })}
            className="flex-1 bg-green-600 text-white py-3 rounded-2xl font-medium active:bg-green-700 transition"
          >
            + Submit New
          </button>
        </div>

        {/* Submission Form */}
        <div className="bg-white rounded-3xl shadow mb-8 p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">Share a New Resource</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Resource Title"
              className="w-full p-3 border rounded-lg"
              value={newResource.title}
              onChange={(e) => setNewResource({...newResource, title: e.target.value})}
              required
            />
            <textarea
              placeholder="Description (optional)"
              className="w-full p-3 border rounded-lg h-24"
              value={newResource.description}
              onChange={(e) => setNewResource({...newResource, description: e.target.value})}
            />
            <input
              type="url"
              placeholder="URL[](https://...)"
              className="w-full p-3 border rounded-lg"
              value={newResource.url}
              onChange={(e) => setNewResource({...newResource, url: e.target.value})}
            />
            <input
              type="text"
              placeholder="Category (e.g. Mobile Tech)"
              className="w-full p-3 border rounded-lg"
              value={newResource.category}
              onChange={(e) => setNewResource({...newResource, category: e.target.value})}
            />
            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 rounded-2xl font-medium hover:bg-green-700"
            >
              Submit for Review
            </button>
          </form>
        </div>

        {/* Resources Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {filteredResources.map((resource) => (
            <div key={resource.id} className="bg-white rounded-3xl shadow p-6 hover:shadow-xl transition-all">
              <h3 className="font-semibold text-xl mb-3 text-gray-900 leading-tight">{resource.title}</h3>
              
              {resource.category && (
                <span className="inline-block bg-blue-100 text-blue-700 text-xs px-4 py-1.5 rounded-2xl mb-4 font-medium">
                  {resource.category}
                </span>
              )}
              
              {resource.description && (
                <p className="text-gray-600 mb-5 leading-relaxed">{resource.description}</p>
              )}
              
              {resource.url && (
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-blue-600 font-medium hover:text-blue-800"
                >
                  Open Resource <span className="ml-1">→</span>
                </a>
              )}
            </div>
          ))}
        </div>

        {loading && <p className="text-center mt-8">Loading...</p>}
      </div>
    </div>
  );
}