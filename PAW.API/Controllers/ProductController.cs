using Microsoft.AspNetCore.Mvc;
using PAW.DataAccess.Repositories;
using PAW.Models;
using PAW.Models.DTO;

namespace PAW.API.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class ProductController(ILogger<ProductController> logger, IProductRepository productRepository) : ControllerBase
    {
        [HttpGet(Name = "GetProducts")]
        public async Task<IEnumerable<ProductDTO>> GetAll()
        {
            var products = await productRepository.ReadAsync() ?? [];
            return products.Select(ProductDTO.ConvertFrom);
        }

        [HttpGet("{id:int}", Name = "GetProductById")]
        public async Task<ActionResult<ProductDTO>> GetById(int id)
        {
            var product = await productRepository.FindAsync(id);
            return ProductDTO.ConvertFrom(product);
        }


        [HttpPost]
        public async Task<bool> Save([FromBody] IEnumerable<Product> Products)
        {
            foreach (var p in Products)
            {
                if (p.ProductId > 0)
                    await productRepository.CreateAsync(p);
                else await productRepository.UpdateAsync(p);
            }

            return true;
        }

        [HttpDelete]
        public async Task<bool> Delete(Product Product)
        {
            return await productRepository.DeleteAsync(Product);
        }
    }
}
