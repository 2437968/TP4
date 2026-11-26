export type Cocktail = {
  id: string;
  name: string;
  image: string | null;
  instructions: string;
};

export type CountryInfo = {
  name: string;
  flag: string;
  region: string;
  subregion: string;
};

export async function searchRumCocktails(query = 'rum'): Promise<Cocktail[]> {
  const response = await fetch(
    `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`,
  );
  if (!response.ok) throw new Error(`Cocktails: erreur HTTP ${response.status}`);

  const data = (await response.json()) as {
    drinks: Array<{ idDrink: string; strDrink: string; strDrinkThumb: string | null; strInstructions: string }> | null;
  };

  return (data.drinks ?? []).map((drink) => ({
    id: drink.idDrink,
    name: drink.strDrink,
    image: drink.strDrinkThumb,
    instructions: drink.strInstructions,
  }));
}

export async function getCountryInfo(country: string): Promise<CountryInfo | null> {
  if (!country.trim()) return null;

  const response = await fetch(
    `https://restcountries.com/v3.1/name/${encodeURIComponent(country)}?fullText=true&fields=name,flags,region,subregion`,
  );
  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(`Pays: erreur HTTP ${response.status}`);
  }

  const data = (await response.json()) as Array<{
    name: { common: string };
    flags: { emoji?: string };
    region: string;
    subregion: string;
  }>;
  const countryData = data[0];

  if (!countryData) return null;
  return {
    name: countryData.name.common,
    flag: countryData.flags.emoji ?? '🏴',
    region: countryData.region,
    subregion: countryData.subregion,
  };
}
