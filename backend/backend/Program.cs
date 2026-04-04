using backend.Data;
using backend.Models;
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
            policy.WithOrigins(
                    "http://localhost:5173",
                    "https://salmon-desert-0f5a61c10.2.azurestaticapps.net")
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
                "id_asc" => booksQuery.OrderBy(book => book.BookId),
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

app.MapPost(
        "/api/books",
        async (Book book, BookstoreContext db) =>
        {
            book.BookId = 0;
            db.Books.Add(book);
            await db.SaveChangesAsync();
            return Results.Created($"/api/books/{book.BookId}", book);
        }
    )
    .WithName("CreateBook")
    .WithOpenApi();

app.MapPut(
        "/api/books/{bookId:int}",
        async (int bookId, Book input, BookstoreContext db) =>
        {
            var existing = await db.Books.FindAsync(bookId);
            if (existing is null)
            {
                return Results.NotFound();
            }

            existing.Title = input.Title;
            existing.Author = input.Author;
            existing.Publisher = input.Publisher;
            existing.Isbn = input.Isbn;
            existing.Classification = input.Classification;
            existing.Category = input.Category;
            existing.PageCount = input.PageCount;
            existing.Price = input.Price;

            await db.SaveChangesAsync();
            return Results.Ok(existing);
        }
    )
    .WithName("UpdateBook")
    .WithOpenApi();

app.MapDelete(
        "/api/books/{bookId:int}",
        async (int bookId, BookstoreContext db) =>
        {
            var existing = await db.Books.FindAsync(bookId);
            if (existing is null)
            {
                return Results.NotFound();
            }

            db.Books.Remove(existing);
            await db.SaveChangesAsync();
            return Results.NoContent();
        }
    )
    .WithName("DeleteBook")
    .WithOpenApi();

app.Run();
