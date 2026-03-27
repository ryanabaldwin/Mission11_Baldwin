using backend.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddDbContext<BookstoreContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("BookstoreConnection")));
builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "FrontendPolicy",
        policy =>
            policy.WithOrigins("http://localhost:5173")
                .AllowAnyHeader()
                .AllowAnyMethod()
    );
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("FrontendPolicy");
app.UseHttpsRedirection();

app.MapGet(
        "/api/books",
        async (BookstoreContext db, HttpRequest request, int page = 1, int pageSize = 5, string sort = "title_asc") =>
        {
            var safePage = page < 1 ? 1 : page;
            var safePageSize = pageSize < 1 ? 5 : Math.Min(pageSize, 50);

            var booksQuery = db.Books.AsNoTracking();
            var selectedCategories = request.Query["categories"]
                .SelectMany(category => category.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray();

            if (selectedCategories.Length > 0)
            {
                booksQuery = booksQuery.Where(book => selectedCategories.Contains(book.Category));
            }

            booksQuery = sort.ToLower() switch
            {
                "title_desc" => booksQuery.OrderByDescending(book => book.Title).ThenBy(book => book.BookId),
                _ => booksQuery.OrderBy(book => book.Title).ThenBy(book => book.BookId),
            };

            var totalCount = await booksQuery.CountAsync();
            var books = await booksQuery
                .Skip((safePage - 1) * safePageSize)
                .Take(safePageSize)
                .ToListAsync();

            var totalPages = (int)Math.Ceiling(totalCount / (double)safePageSize);

            var categories = await db.Books.AsNoTracking()
                .Select(book => book.Category)
                .Where(category => !string.IsNullOrWhiteSpace(category))
                .Distinct()
                .OrderBy(category => category)
                .ToListAsync();

            return Results.Ok(
                new
                {
                    books,
                    totalCount,
                    page = safePage,
                    pageSize = safePageSize,
                    totalPages,
                    categories,
                }
            );
        }
    )
    .WithName("GetBooks")
    .WithOpenApi();

app.Run();
