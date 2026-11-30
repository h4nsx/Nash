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

    void Remove(string key);
    void InvalidateGroup(string group);
}

