using Microsoft.AspNetCore.Mvc;
using PAW.Tasks;
using PAW.Web.Models;

namespace PAW.Web.Controllers;

public sealed class SyncController : Controller
{
    [HttpGet]
    public async Task<IActionResult> Index(
        int count = 5,
        string identifier = "WEB",
        bool runSynchronously = false)
    {
        var model = new SyncDemoViewModel
        {
            Count = count,
            Identifier = identifier,
            RunSynchronously = runSynchronously
        };

        if (count is < 0 or > 100 || string.IsNullOrWhiteSpace(identifier) || identifier.Length > 20)
        {
            model.Error = "Use una cantidad entre 0 y 100 y un identificador de 1 a 20 caracteres.";
            return View(model);
        }

        // La clase original siempre crea una tarea. Aquí se compara cómo la espera el llamador.
        var task = Sync.ExecuteItems(count, identifier);
        var items = runSynchronously ? task.GetAwaiter().GetResult() : await task;
        model.Lines = items.ToArray();

        return View(model);
    }
}
