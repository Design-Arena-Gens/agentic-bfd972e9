'use client';

import { useState } from 'react';
import { Task, GMBProfile } from '@/types/gmb';
import { X, Sparkles, Save, Loader2 } from 'lucide-react';
import axios from 'axios';

interface TaskModalProps {
  task: Task;
  profile: GMBProfile;
  onClose: () => void;
  onComplete: (taskId: string, updatedData: any) => void;
}

export default function TaskModal({ task, profile, onClose, onComplete }: TaskModalProps) {
  const [value, setValue] = useState<string>(task.currentValue || '');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [postContent, setPostContent] = useState('');
  const [attributes, setAttributes] = useState<string[]>(task.currentValue || []);

  const handleAISuggest = async () => {
    setAiLoading(true);
    try {
      let requestData: any = {
        businessInfo: {
          title: profile.title,
          location: profile.address?.locality || '',
          categories: profile.categories,
        }
      };

      if (task.type === 'add_description' || task.type === 'improve_description') {
        requestData.type = 'description';
        requestData.currentValue = value;
      } else if (task.type === 'respond_to_reviews') {
        requestData.type = 'review_reply';
        requestData.currentValue = selectedReview;
      } else if (task.type === 'create_post') {
        requestData.type = 'post';
        requestData.currentValue = postContent;
      } else if (task.type === 'add_attributes') {
        requestData.type = 'attributes';
        requestData.currentValue = attributes;
      }

      const response = await axios.post('/api/ai-suggest', requestData);

      if (task.type === 'add_description' || task.type === 'improve_description') {
        setValue(response.data.suggestion);
      } else if (task.type === 'respond_to_reviews') {
        setValue(response.data.suggestion);
      } else if (task.type === 'create_post') {
        setPostContent(response.data.suggestion);
      } else if (task.type === 'add_attributes') {
        const suggestedAttrs = response.data.suggestion.split('\n').filter((a: string) => a.trim());
        setAttributes(suggestedAttrs);
      }
    } catch (error) {
      console.error('Failed to get AI suggestion:', error);
      alert('Failed to generate AI suggestion. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let updateData: any = {};

      switch (task.type) {
        case 'add_description':
        case 'improve_description':
          updateData = { description: value };
          break;
        case 'update_website':
          updateData = { websiteUrl: value };
          break;
        case 'update_phone':
          updateData = { phoneNumbers: [value] };
          break;
        case 'add_photos':
          // In real implementation, upload photos to GMB
          updateData = { photos: selectedPhotos };
          break;
        case 'respond_to_reviews':
          if (selectedReview) {
            // In real implementation, submit review reply to GMB
            updateData = { reviewReply: { reviewId: selectedReview.name, comment: value } };
          }
          break;
        case 'create_post':
          updateData = { post: { summary: postContent } };
          break;
        case 'add_attributes':
          updateData = { attributes: attributes.map(a => ({ name: a, value: 'true' })) };
          break;
      }

      // Simulate API call to update GMB profile
      await axios.patch('/api/gmb/profile', {
        accountId: 'demo-account',
        locationId: 'demo-location',
        updates: updateData
      });

      onComplete(task.id, updateData);
      onClose();
    } catch (error) {
      console.error('Failed to complete task:', error);
      alert('Failed to complete task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderTaskContent = () => {
    switch (task.type) {
      case 'add_description':
      case 'improve_description':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Business Description
              </label>
              <textarea
                value={value}
                onChange={(e) => setValue(e.target.value)}
                rows={8}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="Write a compelling description for your business..."
              />
              <p className="mt-2 text-sm text-gray-500">
                {value.length} characters (recommended: 150-250)
              </p>
            </div>
            <button
              onClick={handleAISuggest}
              disabled={aiLoading}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  AI Generate
                </>
              )}
            </button>
          </div>
        );

      case 'add_photos':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Photos
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setSelectedPhotos(Array.from(e.target.files || []))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <p className="mt-2 text-sm text-gray-500">
                Upload high-quality photos of your business, products, or team. (Current: {task.currentValue}, Goal: 10+)
              </p>
            </div>
            {selectedPhotos.length > 0 && (
              <div className="grid grid-cols-3 gap-4">
                {selectedPhotos.map((photo, idx) => (
                  <div key={idx} className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                    <img
                      src={URL.createObjectURL(photo)}
                      alt={`Preview ${idx + 1}`}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'respond_to_reviews':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Review to Respond
              </label>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {task.currentValue?.map((review: any, idx: number) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedReview(review)}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedReview?.name === review.name
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-medium text-gray-900">{review.reviewer.displayName}</p>
                        <div className="flex items-center gap-1 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={i < review.starRating ? 'text-yellow-400' : 'text-gray-300'}>
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{review.comment}</p>
                  </div>
                ))}
              </div>
            </div>
            {selectedReview && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Response
                </label>
                <textarea
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  rows={5}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="Write your response..."
                />
                <button
                  onClick={handleAISuggest}
                  disabled={aiLoading}
                  className="mt-3 flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      AI Generate Response
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        );

      case 'create_post':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Post Content
              </label>
              <textarea
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="Share an update, offer, or news with your customers..."
              />
              <p className="mt-2 text-sm text-gray-500">
                Regular posts keep customers engaged and improve your visibility.
              </p>
            </div>
            <button
              onClick={handleAISuggest}
              disabled={aiLoading}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  AI Generate Post
                </>
              )}
            </button>
          </div>
        );

      case 'update_website':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Website URL
              </label>
              <input
                type="url"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://yourwebsite.com"
              />
              <p className="mt-2 text-sm text-gray-500">
                Add your website to drive more traffic to your business.
              </p>
            </div>
          </div>
        );

      case 'add_attributes':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Business Attributes
              </label>
              <div className="space-y-2">
                {attributes.map((attr, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={attr}
                      onChange={(e) => {
                        const newAttrs = [...attributes];
                        newAttrs[idx] = e.target.value;
                        setAttributes(newAttrs);
                      }}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Wheelchair accessible"
                    />
                    <button
                      onClick={() => setAttributes(attributes.filter((_, i) => i !== idx))}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setAttributes([...attributes, ''])}
                className="mt-3 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Add Attribute
              </button>
            </div>
            <button
              onClick={handleAISuggest}
              disabled={aiLoading}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  AI Suggest Attributes
                </>
              )}
            </button>
          </div>
        );

      default:
        return (
          <div className="py-8 text-center text-gray-500">
            This task type is not yet implemented.
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-5 text-white">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold">{task.title}</h2>
              <p className="mt-2 text-blue-100">{task.description}</p>
              <div className="mt-3 inline-flex items-center gap-2 bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                <span className="font-medium">{task.impact}</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 overflow-y-auto max-h-[calc(90vh-250px)]">
          {renderTaskContent()}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Complete Task
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
