FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ASP_Server/ASP_Server.csproj ASP_Server/
RUN dotnet restore ASP_Server/ASP_Server.csproj

COPY ASP_Server/ ASP_Server/
RUN dotnet publish ASP_Server/ASP_Server.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

EXPOSE 8080
ENTRYPOINT ["dotnet", "ASP_Server.dll"]