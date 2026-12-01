namespace Application.Common.Interfaces;

public interface ICacheService
{
    Task<T> GetOrCreateAsync<T>(
        string key,
        string group,
        TimeSpan ttl,
        int size,
        Func<CancellationToken, Task<T>> factory,
        CancellationToken cancellationToken = default);

    T? Get<T>(string key);
    void Set<T>(string key, T value, TimeSpan ttl, int size = 1);
    void Remove(string key);
    void InvalidateGroup(string group);
}

