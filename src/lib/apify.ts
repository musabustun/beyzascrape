import { ApifyClient } from 'apify-client';

const client = new ApifyClient({
  token: process.env.APIFY_API_TOKEN,
});

export async function fetchInstagramProfile(username: string) {
  if (!process.env.APIFY_API_TOKEN) {
    throw new Error('APIFY_API_TOKEN is not set in environment variables');
  }

  // Apify Instagram Scraper Input
  const input = {
    usernames: [username], // Some apify actors use usernames array
  };

  try {
    // Run the Actor apify/instagram-scraper (shu8hvrXbJbY3Eb9W)
    const run = await client.actor("apify/instagram-scraper").call({
      addIgAppAppId: false,
      corsProxy: false,
      directUrls: [
        `https://www.instagram.com/${username}/`
      ],
      enhanceUserSearchWithFacebookPage: false,
      isUserTaggedFeedURL: false,
      resultsLimit: 1,
      resultsType: "details", // the type for profile scraping
      searchLimit: 1,
      searchType: "hashtag",
      skipPinnedPosts: false,
    });

    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    if (!items || items.length === 0) {
      throw new Error(`Profile data for ${username} could not be retrieved.`);
    }

    const profileData = items[0] as any;

    // Fallbacks provided in case the API structure shifts slightly
    return {
      username: profileData.username || username,
      fullName: profileData.fullName || profileData.full_name || '',
      followersCount: profileData.followersCount ?? profileData.edge_followed_by?.count ?? 0,
      followingCount: profileData.followsCount ?? profileData.edge_follow?.count ?? 0,
      profilePicUrl: profileData.profilePicUrl || profileData.profile_pic_url || '',
    };
  } catch (error: any) {
    console.error(`Apify Error for ${username}:`, error.message);
    throw new Error(`Failed to fetch profile: ${error.message}`);
  }
}
