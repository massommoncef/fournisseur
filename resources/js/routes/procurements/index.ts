import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/procurements',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProcurementController::index
 * @see app/Http/Controllers/ProcurementController.php:23
 * @route '/procurements'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\ProcurementController::update
 * @see app/Http/Controllers/ProcurementController.php:85
 * @route '/procurements/{procurement}'
 */
export const update = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/procurements/{procurement}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProcurementController::update
 * @see app/Http/Controllers/ProcurementController.php:85
 * @route '/procurements/{procurement}'
 */
update.url = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { procurement: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { procurement: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    procurement: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        procurement: typeof args.procurement === 'object'
                ? args.procurement.id
                : args.procurement,
                }

    return update.definition.url
            .replace('{procurement}', parsedArgs.procurement.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProcurementController::update
 * @see app/Http/Controllers/ProcurementController.php:85
 * @route '/procurements/{procurement}'
 */
update.post = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ProcurementController::update
 * @see app/Http/Controllers/ProcurementController.php:85
 * @route '/procurements/{procurement}'
 */
    const updateForm = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ProcurementController::update
 * @see app/Http/Controllers/ProcurementController.php:85
 * @route '/procurements/{procurement}'
 */
        updateForm.post = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, options),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\ProcurementController::complete
 * @see app/Http/Controllers/ProcurementController.php:142
 * @route '/procurements/{procurement}/completion'
 */
export const complete = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: complete.url(args, options),
    method: 'patch',
})

complete.definition = {
    methods: ["patch"],
    url: '/procurements/{procurement}/completion',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\ProcurementController::complete
 * @see app/Http/Controllers/ProcurementController.php:142
 * @route '/procurements/{procurement}/completion'
 */
complete.url = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { procurement: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { procurement: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    procurement: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        procurement: typeof args.procurement === 'object'
                ? args.procurement.id
                : args.procurement,
                }

    return complete.definition.url
            .replace('{procurement}', parsedArgs.procurement.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProcurementController::complete
 * @see app/Http/Controllers/ProcurementController.php:142
 * @route '/procurements/{procurement}/completion'
 */
complete.patch = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: complete.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\ProcurementController::complete
 * @see app/Http/Controllers/ProcurementController.php:142
 * @route '/procurements/{procurement}/completion'
 */
    const completeForm = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: complete.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ProcurementController::complete
 * @see app/Http/Controllers/ProcurementController.php:142
 * @route '/procurements/{procurement}/completion'
 */
        completeForm.patch = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: complete.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    complete.form = completeForm
/**
* @see \App\Http\Controllers\ProcurementController::document
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
export const document = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: document.url(args, options),
    method: 'get',
})

document.definition = {
    methods: ["get","head"],
    url: '/procurements/{procurement}/document',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProcurementController::document
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
document.url = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { procurement: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { procurement: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    procurement: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        procurement: typeof args.procurement === 'object'
                ? args.procurement.id
                : args.procurement,
                }

    return document.definition.url
            .replace('{procurement}', parsedArgs.procurement.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProcurementController::document
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
document.get = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: document.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProcurementController::document
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
document.head = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: document.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProcurementController::document
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
    const documentForm = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: document.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProcurementController::document
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
        documentForm.get = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: document.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProcurementController::document
 * @see app/Http/Controllers/ProcurementController.php:108
 * @route '/procurements/{procurement}/document'
 */
        documentForm.head = (args: { procurement: number | { id: number } } | [procurement: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: document.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    document.form = documentForm
const procurements = {
    index: Object.assign(index, index),
update: Object.assign(update, update),
complete: Object.assign(complete, complete),
document: Object.assign(document, document),
}

export default procurements