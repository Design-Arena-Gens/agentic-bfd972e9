import { GMBProfile, Task } from '@/types/gmb';

export class GMBService {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getProfile(accountId: string, locationId: string): Promise<GMBProfile> {
    // Mock data for demo - replace with actual GMB API call
    return {
      name: `accounts/${accountId}/locations/${locationId}`,
      locationName: locationId,
      title: "Joe's Pizza Restaurant",
      description: "Pizza place",
      categories: ["Pizza Restaurant", "Italian Restaurant"],
      phoneNumbers: ["+1-555-0123"],
      websiteUrl: "https://joespizza.com",
      openingHours: {
        periods: [
          {
            openDay: "MONDAY",
            openTime: "09:00",
            closeDay: "MONDAY",
            closeTime: "22:00"
          }
        ]
      },
      photos: [
        {
          name: "photo1",
          mediaFormat: "PHOTO",
          sourceUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591",
          category: "FOOD"
        }
      ],
      attributes: [
        {
          name: "wheelchair_accessible",
          value: "true"
        }
      ],
      reviews: [
        {
          name: "review1",
          reviewer: {
            displayName: "John Smith",
            profilePhotoUrl: ""
          },
          starRating: 5,
          comment: "Great pizza and excellent service!",
          createTime: "2024-01-15T10:30:00Z",
          updateTime: "2024-01-15T10:30:00Z"
        },
        {
          name: "review2",
          reviewer: {
            displayName: "Sarah Johnson",
            profilePhotoUrl: ""
          },
          starRating: 4,
          comment: "Good food but a bit slow on delivery.",
          createTime: "2024-01-10T14:20:00Z",
          updateTime: "2024-01-10T14:20:00Z"
        }
      ],
      posts: [],
      address: {
        addressLines: ["123 Main Street"],
        locality: "New York",
        administrativeArea: "NY",
        postalCode: "10001",
        country: "US"
      }
    };
  }

  async updateProfile(accountId: string, locationId: string, updates: Partial<GMBProfile>): Promise<GMBProfile> {
    // In real implementation, this would call GMB API to update the profile
    console.log('Updating profile:', updates);

    // Mock response
    const currentProfile = await this.getProfile(accountId, locationId);
    return {
      ...currentProfile,
      ...updates
    };
  }

  async uploadPhotos(accountId: string, locationId: string, photos: File[]): Promise<void> {
    // GMB API photo upload logic
    console.log('Uploading photos:', photos);
  }

  async createPost(accountId: string, locationId: string, postData: any): Promise<void> {
    // GMB API post creation logic
    console.log('Creating post:', postData);
  }

  async replyToReview(accountId: string, locationId: string, reviewId: string, reply: string): Promise<void> {
    // GMB API review reply logic
    console.log('Replying to review:', reviewId, reply);
  }
}

export function analyzeTasks(profile: GMBProfile): Task[] {
  const tasks: Task[] = [];

  // Check description
  if (!profile.description || profile.description.length < 50) {
    tasks.push({
      id: 'task-description',
      type: profile.description ? 'improve_description' : 'add_description',
      title: profile.description ? 'Improve Business Description' : 'Add Business Description',
      description: profile.description
        ? 'Your description is too short. A detailed description helps customers understand your business better.'
        : 'Add a detailed description to help customers find and understand your business.',
      priority: 'high',
      impact: 'High - Better descriptions increase visibility by 30%',
      status: 'pending',
      currentValue: profile.description || '',
      category: 'Profile Optimization'
    });
  }

  // Check photos
  if (!profile.photos || profile.photos.length < 5) {
    tasks.push({
      id: 'task-photos',
      type: 'add_photos',
      title: 'Add More Photos',
      description: `You have ${profile.photos?.length || 0} photos. Businesses with 10+ photos get 35% more engagement.`,
      priority: 'high',
      impact: 'High - More photos increase customer engagement by 35%',
      status: 'pending',
      currentValue: profile.photos?.length || 0,
      category: 'Media'
    });
  }

  // Check business hours
  if (!profile.openingHours || profile.openingHours.periods.length < 7) {
    tasks.push({
      id: 'task-hours',
      type: 'add_business_hours',
      title: 'Complete Business Hours',
      description: 'Add hours for all days of the week to help customers know when you\'re open.',
      priority: 'medium',
      impact: 'Medium - Complete hours reduce customer confusion',
      status: 'pending',
      currentValue: profile.openingHours?.periods.length || 0,
      category: 'Profile Optimization'
    });
  }

  // Check reviews without replies
  const unrepliedReviews = profile.reviews?.filter(r => !r.reviewReply) || [];
  if (unrepliedReviews.length > 0) {
    tasks.push({
      id: 'task-reviews',
      type: 'respond_to_reviews',
      title: 'Respond to Customer Reviews',
      description: `You have ${unrepliedReviews.length} reviews without responses. Responding shows you care about customer feedback.`,
      priority: 'high',
      impact: 'High - Responding to reviews increases customer trust by 40%',
      status: 'pending',
      currentValue: unrepliedReviews,
      category: 'Customer Engagement'
    });
  }

  // Check posts
  if (!profile.posts || profile.posts.length === 0) {
    tasks.push({
      id: 'task-posts',
      type: 'create_post',
      title: 'Create Your First Post',
      description: 'Regular posts keep customers engaged and improve your local search ranking.',
      priority: 'medium',
      impact: 'Medium - Regular posts increase visibility by 20%',
      status: 'pending',
      category: 'Content Marketing'
    });
  }

  // Check website
  if (!profile.websiteUrl) {
    tasks.push({
      id: 'task-website',
      type: 'update_website',
      title: 'Add Website URL',
      description: 'Adding a website helps customers learn more about your business.',
      priority: 'medium',
      impact: 'Medium - Websites drive 25% more traffic',
      status: 'pending',
      currentValue: '',
      category: 'Profile Optimization'
    });
  }

  // Check attributes
  if (!profile.attributes || profile.attributes.length < 5) {
    tasks.push({
      id: 'task-attributes',
      type: 'add_attributes',
      title: 'Add Business Attributes',
      description: 'Attributes like "Wheelchair Accessible" or "Free WiFi" help customers find businesses that meet their needs.',
      priority: 'low',
      impact: 'Low - Attributes help customers filter search results',
      status: 'pending',
      currentValue: profile.attributes?.length || 0,
      category: 'Profile Optimization'
    });
  }

  return tasks;
}
