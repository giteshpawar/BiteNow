# Build Stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["BiteNow.API.csproj", "./"]
RUN dotnet restore "BiteNow.API.csproj"
COPY . .
RUN dotnet publish "BiteNow.API.csproj" -c Release -o /app/publish

# Runtime Stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENV PORT=8080
ENTRYPOINT ["dotnet", "BiteNow.API.dll"]