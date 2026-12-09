using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System.Globalization;
using PAW.Tasks;

namespace PAW.Tasks.Tests;

// Console.SetOut cambia un recurso global: estas pruebas no deben ejecutarse en paralelo.
[TestClass]
[DoNotParallelize]
public sealed class SyncTests
{
    [TestMethod]
    public async Task Execute_ThreeIterations_WritesExpectedLinesInOrder()
    {
        // Arrange: capturar la consola permite comprobar Execute sin modificarlo.
        // Act
        var lines = await CaptureConsoleAsync(() => Sync.Execute(3, "AAA"));

        // Assert
        CollectionAssert.AreEqual(new[]
        {
            "AAA - Second 1", "AAA - Second 2", "AAA - Second 3"
        }, lines);
    }

    [TestMethod]
    [DataRow(0)]
    [DataRow(-2)]
    public async Task Execute_NonPositiveCount_WritesNothing(int secs)
    {
        var lines = await CaptureConsoleAsync(() => Sync.Execute(secs, "AAA"));
        Assert.IsEmpty(lines);
    }

    [TestMethod]
    public async Task Execute_EmptyIdentifier_PreservesOutputFormat()
    {
        var lines = await CaptureConsoleAsync(() => Sync.Execute(1, ""));
        CollectionAssert.AreEqual(new[] { " - Second 1" }, lines);
    }

    [TestMethod]
    public async Task ExecuteItems_ThreeIterations_ReturnsExpectedLinesInOrder()
    {
        var result = await Sync.ExecuteItems(3, "BBB");
        CollectionAssert.AreEqual(new[]
        {
            "BBB - Second 1", "BBB - Second 2", "BBB - Second 3"
        }, result.ToArray());
    }

    [TestMethod]
    [DataRow(0)]
    [DataRow(-2)]
    public async Task ExecuteItems_NonPositiveCount_ReturnsEmptyCollection(int secs)
    {
        var result = await Sync.ExecuteItems(secs, "BBB");
        Assert.IsEmpty(result);
    }

    [TestMethod]
    public async Task ExecuteItems_OneIteration_UsesSuppliedIdentifier()
    {
        var result = await Sync.ExecuteItems(1, "Mi tarea");
        CollectionAssert.AreEqual(new[] { "Mi tarea - Second 1" }, result.ToArray());
    }

    [TestMethod]
    public async Task ExecuteItems_DoesNotWriteToConsole()
    {
        var lines = await CaptureConsoleAsync(async () =>
        {
            await Sync.ExecuteItems(2, "BBB");
        });
        Assert.IsEmpty(lines);
    }

    [TestMethod]
    [DataRow("0")]
    [DataRow("-2")]
    public async Task ExecuteEval_NonPositiveCount_WritesNothing(string value)
    {
        var secs = decimal.Parse(value, CultureInfo.InvariantCulture);
        var lines = await CaptureConsoleAsync(() => Sync.ExecuteEval(secs, "CCC"));
        Assert.IsEmpty(lines);
    }

    [TestMethod]
    [DataRow("0.5")]
    [DataRow("1")]
    [DataRow("3.5")]
    public async Task ExecuteEval_SmallPositiveCount_OnlyWritesFirstIteration(string value)
    {
        var secs = decimal.Parse(value, CultureInfo.InvariantCulture);
        var lines = await CaptureConsoleAsync(() => Sync.ExecuteEval(secs, "CCC"));
        CollectionAssert.AreEqual(new[] { "CCC - Second 1" }, lines);
    }

    [TestMethod]
    [TestCategory("LimiteExecuteEval")]
    public async Task ExecuteEval_CrossesHundredMillionBoundary_WritesOnlyMultiples()
    {
        // Verifica el divisor y el límite real de la clase: esta prueba tarda más.
        var lines = await CaptureConsoleAsync(() => Sync.ExecuteEval(100000001m, "CCC"));
        CollectionAssert.AreEqual(new[]
        {
            "CCC - Second 1", "CCC - Second 100000001"
        }, lines);
    }

    private static async Task<string[]> CaptureConsoleAsync(Func<Task> action)
    {
        var originalOutput = Console.Out;
        using var buffer = new StringWriter(CultureInfo.InvariantCulture);
        try
        {
            Console.SetOut(TextWriter.Synchronized(buffer));
            await action();
            return buffer.ToString().Split(
                new[] { "\r\n", "\n" }, StringSplitOptions.RemoveEmptyEntries);
        }
        finally
        {
            Console.SetOut(originalOutput);
        }
    }
}
