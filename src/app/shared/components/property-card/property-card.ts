import { Component, computed, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Property } from '../../../core/models/property.model';
import { PropImg } from '../prop-img/prop-img';

@Component({
  selector: 'app-property-card',
  imports: [RouterLink, CurrencyPipe, PropImg],
  templateUrl: './property-card.html',
  styleUrl: './property-card.scss',
})
export class PropertyCard {
  readonly property = input.required<Property>();
  readonly isFavourite = input<boolean>(false);
  readonly toggleFavourite = output<string>();

  protected readonly coverImage = computed(() => this.property().images[0] ?? '');

  protected onToggleFavourite(): void {
    this.toggleFavourite.emit(this.property().id);
  }
}
