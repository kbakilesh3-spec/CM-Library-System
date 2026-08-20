package com.library.security;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RateLimiterService {

    private final Map<String, TokenBucket> buckets = new ConcurrentHashMap<>();

    public boolean tryConsume(String key, int maxRequestsPerMinute) {
        TokenBucket bucket = buckets.computeIfAbsent(key, k -> new TokenBucket(maxRequestsPerMinute));
        return bucket.tryConsume();
    }

    private static class TokenBucket {
        private final int capacity;
        private int tokens;
        private long lastRefillTime;

        public TokenBucket(int capacity) {
            this.capacity = capacity;
            this.tokens = capacity;
            this.lastRefillTime = System.currentTimeMillis();
        }

        public synchronized boolean tryConsume() {
            refill();
            if (tokens > 0) {
                tokens--;
                return true;
            }
            return false;
        }

        private void refill() {
            long now = System.currentTimeMillis();
            if (now - lastRefillTime > 60000) {
                tokens = capacity;
                lastRefillTime = now;
            }
        }
    }
}
