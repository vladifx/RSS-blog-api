import { Injectable } from "@nestjs/common";
import { GenericFetcher } from "./fetchers/generic.fetcher";

@Injectable()
export class SourceResolver {
  constructor(
    private readonly genericFetcher: GenericFetcher,
  ) {}

  resolve(source: string) {
    switch (source) {
      /*
        Можливо у майбутньому будуть потрібні особливі обробнини окремих ресурсів
      */
      default:
        return this.genericFetcher;
    }
  }
}