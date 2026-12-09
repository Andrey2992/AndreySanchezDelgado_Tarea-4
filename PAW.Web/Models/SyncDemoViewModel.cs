namespace PAW.Web.Models;

public sealed class SyncDemoViewModel
{
    public int Count { get; set; } = 5;
    public string Identifier { get; set; } = "WEB";
    public bool RunSynchronously { get; set; }
    public IReadOnlyList<string> Lines { get; set; } = [];
    public string? Error { get; set; }
}
