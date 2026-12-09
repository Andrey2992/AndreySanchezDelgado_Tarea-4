using PAW.Tasks;

Console.WriteLine("Ejemplo de Sync copiado de las capturas de clase:");
var taskA = Sync.Execute(5, "AAA");
await Sync.Execute(5, "BBB");
await taskA;

Console.WriteLine("ExecuteEval con un número pequeño:");
await Sync.ExecuteEval(3.5m, "CCC");

var items = await Sync.ExecuteItems(3, "API");
Console.WriteLine($"ExecuteItems: {string.Join(", ", items)}");
