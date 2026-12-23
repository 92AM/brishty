import cache from 'memory-cache';

const fetchResponseFromClient = async (
    url: string,
    cacheExpiryInMillisecond: number,
    requestInitializer?: any | undefined,
): Promise<any> => {
    const response = await fetch(url, requestInitializer && requestInitializer);
    const responseData = await response.json();
    // Only cache successes, otherwise a rate limit (429) or outage would be served for the whole cache period.
    if (response.ok) {
        cache.put(url, responseData, cacheExpiryInMillisecond);
    }
    return responseData;
};

export const fetchResponseFromClientOrCache = async (
    url: string,
    cacheExpiryInMillisecond: number,
    requestInitializer?: any | undefined,
): Promise<any> => cache.get(url) ?? (await fetchResponseFromClient(url, cacheExpiryInMillisecond, requestInitializer));
