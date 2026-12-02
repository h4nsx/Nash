using System.Collections.Concurrent;
using Application.Common.Interfaces;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Primitives;

namespace Infrastructure.Services;

public sealed class MemoryCacheService : ICacheService
{
    private const int StripeCount = 64;
    private readonly IMemoryCache _cache;
    private readonly SemaphoreSlim[] _stripes = Enumerable.Range(0, StripeCount)
        .Select(_ => new SemaphoreSlim(1, 1))
        .ToArray();
    private readonly ConcurrentDictionary<string, CancellationTokenSource> _groupTokens = new();

    public MemoryCacheService(IMemoryCache cache)
    {
        _cache = cache;
    }

    private SemaphoreSlim GetStripe(string key)
    {
        var hash = StringComparer.Ordinal.GetHashCode(key);
        return _stripes[(hash & 0x7FFFFFFF) % StripeCount];
    }

    public async Task<T> GetOrCreateAsync<T>(
        string key,
        string group,
        TimeSpan ttl,
        int size,
        Func<CancellationToken, Task<T>> factory,
        CancellationToken cancellationToken = default)
    {
        if (_cache.TryGetValue(key, out T? existing) && existing is not null)
        {
            return existing;
        }

        var semaphore = GetStripe(key);
        await semaphore.WaitAsync(cancellationToken);
        try
        {
            if (_cache.TryGetValue(key, out existing) && existing is not null)
            {
                return existing;
            }

            var value = await factory(cancellationToken);
            var cts = _groupTokens.GetOrAdd(group, _ => new CancellationTokenSource());

            var options = new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = ttl,
                Size = Math.Max(1, size)
            };
            options.AddExpirationToken(new CancellationChangeToken(cts.Token));

            _cache.Set(key, value, options);
            return value;
        }
        finally
        {
            semaphore.Release();
        }
    }

    public T? Get<T>(string key)
    {
        return _cache.TryGetValue(key, out T? value) ? value : default;
    }

    public void Set<T>(string key, T value, TimeSpan ttl, int size = 1)
    {
        var options = new MemoryCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = ttl,
            Size = Math.Max(1, size)
        };
        _cache.Set(key, value, options);
    }

    public void Remove(string key) => _cache.Remove(key);

    public void InvalidateGroup(string group)
    {
        if (_groupTokens.TryRemove(group, out var cts))
        {
            try
            {
                cts.Cancel();
            }
            finally
            {
                cts.Dispose();
            }
        }
    }
}

