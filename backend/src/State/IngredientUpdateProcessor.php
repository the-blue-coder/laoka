<?php

declare(strict_types=1);

namespace App\State;

use App\Entity\Ingredient;
use App\Service\IngredientService;
use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;

class IngredientUpdateProcessor implements ProcessorInterface
{
    public function __construct(
        private IngredientService $ingredientService,
    ) {}

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): Ingredient
    {
        return $this->ingredientService->update($data, $data->getName());
    }
}
