using Microsoft.AspNetCore.Mvc;
using PAW.Tasks;

namespace PAW.API.Controllers;

[ApiController]
[Route("api/sync")]
public sealed class SyncController : ControllerBase
{
    [HttpGet("items")]
    public async Task<IActionResult> Items([FromQuery] int count = 5, [FromQuery] string identifier = "API")
    {
        if (!ValidInput(count, identifier))
            return BadRequest("Use count entre 0 y 100 e identifier de 1 a 20 caracteres.");

        return Ok(await Sync.ExecuteItems(count, identifier));
    }

    [HttpGet("execute")]
    public async Task<IActionResult> Execute(
        [FromQuery] int count = 5,
        [FromQuery] string identifier = "API",
        [FromQuery] bool runSynchronously = false)
    {
        if (!ValidInput(count, identifier))
            return BadRequest("Use count entre 0 y 100 e identifier de 1 a 20 caracteres.");

        var task = Sync.Execute(count, identifier);
        if (runSynchronously)
            task.GetAwaiter().GetResult();
        else
            await task;

        return Ok(new
        {
            mode = runSynchronously ? "sincrono" : "asincrono",
            message = "Execute finalizó. La salida está en la consola de PAW.API."
        });
    }

    private static bool ValidInput(int count, string identifier) =>
        count is >= 0 and <= 100 &&
        !string.IsNullOrWhiteSpace(identifier) &&
        identifier.Length <= 20;
}
