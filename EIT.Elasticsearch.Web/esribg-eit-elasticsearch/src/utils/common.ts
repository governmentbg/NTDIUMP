export function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60000);
}

export function addHours(date: Date, hours: number) {
  return new Date(date.getTime() + hours * 60 * 60000);
}

export function addDays(date: Date, days: number) {
  var result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function addYear(date: Date, year: number) {
  const result = new Date();
  result.setFullYear(result.getFullYear() + year);
  return result;
}

export function startOfWeek(date: Date) {
  var diff = date.getDate() - date.getDay() + (date.getDay() === 0 ? -6 : 1);

  return new Date(date.setDate(diff));
}

export const getFormattedDateNow = (): string => {
  const now = new Date();

  const pad = (num: number) => num.toString().padStart(2, "0");

  return (
    now.getFullYear().toString() +
    pad(now.getMonth() + 1) +
    pad(now.getDate()) +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds())
  );
};

export const getUrlParams = (search: any) => {
  let hashes = search.slice(search.indexOf("?") + 1).split("&");
  return hashes.reduce((params: any, hash: any) => {
    let [key, val] = hash.split("=");
    return Object.assign(params, { [key]: decodeURIComponent(val) });
  }, {});
};

export function getText(value: string, length: number) {
  if (value?.length > length) {
    return value.substring(0, length) + " ...";
  }

  return value;
}
